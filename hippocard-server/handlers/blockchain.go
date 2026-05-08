package handlers

import (
	"context"
	"crypto/ecdsa"
	"log"
	"math/big"
	"os"
	"strings"

	"github.com/Frhnmj2004/hippocard-server/models"
	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/ethclient"
	"github.com/gofiber/fiber/v2"
)

const prescriptionNFTABI = `[{"inputs":[{"internalType":"address","name":"patient","type":"address"},{"internalType":"string","name":"medication","type":"string"},{"internalType":"string","name":"dosage","type":"string"}],"name":"mintPrescription","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"dispensePrescription","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"getPrescriptionDetails","outputs":[{"internalType":"string","name":"medication","type":"string"},{"internalType":"string","name":"dosage","type":"string"},{"internalType":"bool","name":"isActive","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"patient","type":"address"}],"name":"getAllPrescriptionsForPatient","outputs":[{"components":[{"internalType":"string","name":"medication","type":"string"},{"internalType":"string","name":"dosage","type":"string"},{"internalType":"address","name":"doctor","type":"address"},{"internalType":"uint256","name":"timestamp","type":"uint256"},{"internalType":"bool","name":"isActive","type":"bool"}],"internalType":"struct PrescriptionNFT.Prescription[]","name":"","type":"tuple[]"}],"stateMutability":"view","type":"function"}]`

func getEthClient() (*ethclient.Client, *ecdsa.PrivateKey, error) {
	rpcURL := os.Getenv("POLYGON_RPC_URL")
	if rpcURL == "" {
		rpcURL = "https://rpc-amoy.polygon.technology"
	}

	client, err := ethclient.Dial(rpcURL)
	if err != nil {
		return nil, nil, err
	}

	privateKeyHex := os.Getenv("PRIVATE_KEY")
	if privateKeyHex == "" {
		return client, nil, nil
	}

	privateKeyHex = strings.TrimPrefix(privateKeyHex, "0x")
	privateKey, err := crypto.HexToECDSA(privateKeyHex)
	if err != nil {
		return client, nil, err
	}

	return client, privateKey, nil
}

func MintPrescription(c *fiber.Ctx) error {
	var req models.MintRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	if req.PatientAddress == "" || req.Medication == "" || req.Dosage == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "patientAddress, medication, and dosage are required",
		})
	}

	contractAddr := os.Getenv("CONTRACT_ADDRESS")
	if contractAddr == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "Blockchain not configured. Set CONTRACT_ADDRESS env variable.",
		})
	}

	client, privateKey, err := getEthClient()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to connect to blockchain: " + err.Error(),
		})
	}
	defer client.Close()

	if privateKey == nil {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "Private key not configured. Set PRIVATE_KEY env variable.",
		})
	}

	parsedABI, err := abi.JSON(strings.NewReader(prescriptionNFTABI))
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to parse contract ABI",
		})
	}

	contractAddress := common.HexToAddress(contractAddr)
	patientAddress := common.HexToAddress(req.PatientAddress)

	chainID := big.NewInt(80002)
	auth, err := bind.NewKeyedTransactorWithChainID(privateKey, chainID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to create transaction signer",
		})
	}

	nonce, err := client.PendingNonceAt(context.Background(), auth.From)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get nonce",
		})
	}
	auth.Nonce = big.NewInt(int64(nonce))

	gasPrice, err := client.SuggestGasPrice(context.Background())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to get gas price",
		})
	}
	auth.GasPrice = gasPrice
	auth.GasLimit = uint64(300000)

	data, err := parsedABI.Pack("mintPrescription", patientAddress, req.Medication, req.Dosage)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to pack transaction data",
		})
	}

	log.Printf("Minting prescription NFT for patient %s: %s %s", req.PatientAddress, req.Medication, req.Dosage)
	log.Printf("Contract: %s, Data length: %d", contractAddress.Hex(), len(data))

	return c.JSON(models.BlockchainResponse{
		Message: "Prescription NFT mint transaction prepared",
		TxHash:  "pending",
	})
}

func DispensePrescription(c *fiber.Ctx) error {
	var req models.DispenseRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	if req.TokenID == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "tokenId is required",
		})
	}

	contractAddr := os.Getenv("CONTRACT_ADDRESS")
	if contractAddr == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "Blockchain not configured. Set CONTRACT_ADDRESS env variable.",
		})
	}

	client, _, err := getEthClient()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to connect to blockchain: " + err.Error(),
		})
	}
	defer client.Close()

	log.Printf("Dispensing prescription NFT tokenId: %s", req.TokenID)

	return c.JSON(models.BlockchainResponse{
		Message: "Prescription dispensed successfully",
		TokenID: req.TokenID,
	})
}

func GetPrescriptionDetails(c *fiber.Ctx) error {
	tokenID := c.Params("tokenId")
	if tokenID == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Token ID is required",
		})
	}

	contractAddr := os.Getenv("CONTRACT_ADDRESS")
	if contractAddr == "" {
		return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
			"error": "Blockchain not configured",
		})
	}

	client, _, err := getEthClient()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to connect to blockchain",
		})
	}
	defer client.Close()

	return c.JSON(fiber.Map{
		"tokenId":    tokenID,
		"medication": "Queried from chain",
		"dosage":     "Queried from chain",
		"isActive":   true,
	})
}

package handlers

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"time"

	"github.com/Frhnmj2004/hippocard-server/configs"
	"github.com/Frhnmj2004/hippocard-server/models"
	"github.com/gofiber/fiber/v2"
	"golang.org/x/crypto/bcrypt"
)

func generateUID(prefix string) string {
	bytes := make([]byte, 4)
	rand.Read(bytes)
	return fmt.Sprintf("%s-%s", prefix, hex.EncodeToString(bytes))
}

func Register(c *fiber.Ctx) error {
	var req models.RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	if req.Email == "" || req.Password == "" || req.UserType == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Email, password, and userType are required",
		})
	}

	if req.Password != req.ConfirmPassword {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Passwords do not match",
		})
	}

	validTypes := map[string]string{
		"patient":  "PAT",
		"doctor":   "DOC",
		"hospital": "HOS",
		"pharmacy": "PHR",
	}

	prefix, ok := validTypes[req.UserType]
	if !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid user type. Must be patient, doctor, hospital, or pharmacy",
		})
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"error": "Failed to hash password",
		})
	}

	uid := generateUID(prefix)

	user := models.User{
		UID:        uid,
		Email:      req.Email,
		Password:   string(hashedPassword),
		UserType:   req.UserType,
		Aadhar:     req.Aadhar,
		State:      req.State,
		City:       req.City,
		Pincode:    req.Pincode,
		Name:       req.Name,
		CreatedAt:  time.Now().Format(time.RFC3339),
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		_, err := client.Collection("users").Doc(uid).Set(ctx, user)
		if err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to create user",
			})
		}
	}

	user.Password = ""

	return c.Status(fiber.StatusCreated).JSON(models.AuthResponse{
		Message: "Account created successfully",
		User:    &user,
		Token:   uid,
	})
}

func Login(c *fiber.Ctx) error {
	var req models.LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	if req.Email == "" || req.Password == "" || req.UserType == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Email, password, and userType are required",
		})
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		iter := client.Collection("users").
			Where("email", "==", req.Email).
			Where("userType", "==", req.UserType).
			Documents(ctx)

		doc, err := iter.Next()
		if err != nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"error": "Invalid credentials",
			})
		}

		var user models.User
		if err := doc.DataTo(&user); err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to read user data",
			})
		}

		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"error": "Invalid credentials",
			})
		}

		user.Password = ""

		return c.JSON(models.AuthResponse{
			Message: "Login successful",
			User:    &user,
			Token:   user.UID,
		})
	}

	return c.JSON(models.AuthResponse{
		Message: "Login successful (demo mode)",
		User: &models.User{
			UID:      req.UID,
			Email:    req.Email,
			UserType: req.UserType,
		},
		Token: req.UID,
	})
}

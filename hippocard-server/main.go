package main

import (
	"log"
	"os"

	"github.com/Frhnmj2004/hippocard-server/configs"
	"github.com/Frhnmj2004/hippocard-server/handlers"
	"github.com/Frhnmj2004/hippocard-server/middleware"
	"github.com/gofiber/fiber/v2"
	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	configs.InitFirebase()

	app := fiber.New(fiber.Config{
		AppName: "HippoCard Server v1.0",
	})

	app.Use(middleware.CORSMiddleware())

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "ok",
			"service": "hippocard-server",
		})
	})

	api := app.Group("/api")

	auth := api.Group("/auth")
	auth.Post("/register", handlers.Register)
	auth.Post("/login", handlers.Login)

	patients := api.Group("/patients")
	patients.Get("/:uid", handlers.GetPatient)
	patients.Get("/:uid/history", handlers.GetMedicalHistory)
	patients.Post("/:uid/history", handlers.AddMedicalHistory)
	patients.Get("/:uid/prescriptions", handlers.GetPrescriptions)
	patients.Post("/:uid/prescriptions", handlers.AddPrescription)

	blockchain := api.Group("/blockchain")
	blockchain.Post("/mint", handlers.MintPrescription)
	blockchain.Post("/dispense", handlers.DispensePrescription)
	blockchain.Get("/prescription/:tokenId", handlers.GetPrescriptionDetails)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("HippoCard server starting on port %s", port)
	log.Fatal(app.Listen(":" + port))
}

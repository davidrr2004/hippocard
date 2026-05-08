package handlers

import (
	"context"
	"time"

	"github.com/Frhnmj2004/hippocard-server/configs"
	"github.com/Frhnmj2004/hippocard-server/models"
	"github.com/gofiber/fiber/v2"
	"google.golang.org/api/iterator"
)

func GetPatient(c *fiber.Ctx) error {
	uid := c.Params("uid")
	if uid == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Patient UID is required",
		})
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		doc, err := client.Collection("users").Doc(uid).Get(ctx)
		if err != nil {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{
				"error": "Patient not found",
			})
		}

		var user models.User
		if err := doc.DataTo(&user); err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to read patient data",
			})
		}
		user.Password = ""
		return c.JSON(user)
	}

	return c.JSON(models.User{
		UID:        uid,
		Name:       "John Doe",
		Age:        35,
		Gender:     "Male",
		BloodGroup: "O+",
		Email:      "john@example.com",
		UserType:   "patient",
	})
}

func GetMedicalHistory(c *fiber.Ctx) error {
	uid := c.Params("uid")
	if uid == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Patient UID is required",
		})
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		iter := client.Collection("medical_history").
			Where("patientUid", "==", uid).
			OrderBy("date", 1).
			Documents(ctx)

		var histories []models.MedicalHistory
		for {
			doc, err := iter.Next()
			if err == iterator.Done {
				break
			}
			if err != nil {
				return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
					"error": "Failed to fetch medical history",
				})
			}

			var history models.MedicalHistory
			if err := doc.DataTo(&history); err != nil {
				continue
			}
			history.ID = doc.Ref.ID
			histories = append(histories, history)
		}

		if histories == nil {
			histories = []models.MedicalHistory{}
		}
		return c.JSON(histories)
	}

	return c.JSON([]models.MedicalHistory{
		{
			ID:         "1",
			PatientUID: uid,
			Date:       "2024-02-15",
			Diagnosis:  "Acute Bronchitis",
			Symptoms:   []string{"Cough", "Fever", "Chest Pain"},
			Notes:      "Prescribed antibiotics and rest for 5 days",
			Doctor:     "Dr. Smith",
			Severity:   "medium",
		},
		{
			ID:         "2",
			PatientUID: uid,
			Date:       "2024-01-20",
			Diagnosis:  "Migraine",
			Symptoms:   []string{"Headache", "Nausea", "Light Sensitivity"},
			Notes:      "Recurring condition, recommended lifestyle changes",
			Doctor:     "Dr. Johnson",
			Severity:   "low",
		},
		{
			ID:         "3",
			PatientUID: uid,
			Date:       "2023-12-05",
			Diagnosis:  "Pneumonia",
			Symptoms:   []string{"High Fever", "Difficulty Breathing", "Fatigue"},
			Notes:      "Hospitalization required for 3 days",
			Doctor:     "Dr. Smith",
			Severity:   "high",
		},
	})
}

func AddMedicalHistory(c *fiber.Ctx) error {
	uid := c.Params("uid")
	if uid == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Patient UID is required",
		})
	}

	var history models.MedicalHistory
	if err := c.BodyParser(&history); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	history.PatientUID = uid
	if history.Date == "" {
		history.Date = time.Now().Format("2006-01-02")
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		doc, _, err := client.Collection("medical_history").Add(ctx, history)
		if err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to add medical history",
			})
		}
		history.ID = doc.ID
	} else {
		history.ID = generateUID("MH")
	}

	return c.Status(fiber.StatusCreated).JSON(history)
}

func GetPrescriptions(c *fiber.Ctx) error {
	uid := c.Params("uid")
	if uid == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Patient UID is required",
		})
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		iter := client.Collection("prescriptions").
			Where("patientUid", "==", uid).
			OrderBy("date", 1).
			Documents(ctx)

		var prescriptions []models.Prescription
		for {
			doc, err := iter.Next()
			if err == iterator.Done {
				break
			}
			if err != nil {
				return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
					"error": "Failed to fetch prescriptions",
				})
			}

			var prescription models.Prescription
			if err := doc.DataTo(&prescription); err != nil {
				continue
			}
			prescription.ID = doc.Ref.ID
			prescriptions = append(prescriptions, prescription)
		}

		if prescriptions == nil {
			prescriptions = []models.Prescription{}
		}
		return c.JSON(prescriptions)
	}

	return c.JSON([]models.Prescription{
		{
			ID:         "1",
			PatientUID: uid,
			Date:       "2024-02-15",
			Medicines: []models.Medicine{
				{Name: "Amoxicillin", Dosage: "500mg", Duration: "7 days"},
				{Name: "Ibuprofen", Dosage: "400mg", Duration: "5 days"},
			},
			IsActive: true,
		},
		{
			ID:         "2",
			PatientUID: uid,
			Date:       "2024-01-20",
			Medicines: []models.Medicine{
				{Name: "Omeprazole", Dosage: "20mg", Duration: "14 days"},
			},
			IsActive: false,
		},
		{
			ID:         "3",
			PatientUID: uid,
			Date:       "2024-02-01",
			Medicines: []models.Medicine{
				{Name: "Cetirizine", Dosage: "10mg", Duration: "30 days"},
				{Name: "Montelukast", Dosage: "10mg", Duration: "30 days"},
			},
			IsActive: true,
		},
		{
			ID:         "4",
			PatientUID: uid,
			Date:       "2023-12-15",
			Medicines: []models.Medicine{
				{Name: "Azithromycin", Dosage: "250mg", Duration: "5 days"},
			},
			IsActive: false,
		},
	})
}

func AddPrescription(c *fiber.Ctx) error {
	uid := c.Params("uid")
	if uid == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Patient UID is required",
		})
	}

	var prescription models.Prescription
	if err := c.BodyParser(&prescription); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "Invalid request body",
		})
	}

	prescription.PatientUID = uid
	if prescription.Date == "" {
		prescription.Date = time.Now().Format("2006-01-02")
	}

	client := configs.GetFirestoreClient()
	if client != nil {
		ctx := context.Background()
		doc, _, err := client.Collection("prescriptions").Add(ctx, prescription)
		if err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "Failed to add prescription",
			})
		}
		prescription.ID = doc.ID
	} else {
		prescription.ID = generateUID("RX")
	}

	return c.Status(fiber.StatusCreated).JSON(prescription)
}

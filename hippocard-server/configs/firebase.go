package configs

import (
	"context"
	"log"
	"os"
	"sync"

	"cloud.google.com/go/firestore"
	firebase "firebase.google.com/go"
	"google.golang.org/api/option"
)

var (
	firestoreClient *firestore.Client
	once            sync.Once
)

func InitFirebase() *firestore.Client {
	once.Do(func() {
		ctx := context.Background()

		credPath := os.Getenv("FIREBASE_CREDENTIALS_PATH")
		if credPath == "" {
			credPath = "configs/firebase_credentials.json"
		}

		if _, err := os.Stat(credPath); os.IsNotExist(err) {
			log.Println("WARNING: Firebase credentials file not found at", credPath)
			log.Println("Running in demo mode without Firebase. Set FIREBASE_CREDENTIALS_PATH to enable.")
			return
		}

		opt := option.WithCredentialsFile(credPath)
		app, err := firebase.NewApp(ctx, nil, opt)
		if err != nil {
			log.Printf("WARNING: Failed to initialize Firebase app: %v\n", err)
			return
		}

		client, err := app.Firestore(ctx)
		if err != nil {
			log.Printf("WARNING: Failed to initialize Firestore client: %v\n", err)
			return
		}

		firestoreClient = client
		log.Println("Firebase initialized successfully")
	})
	return firestoreClient
}

func GetFirestoreClient() *firestore.Client {
	return firestoreClient
}

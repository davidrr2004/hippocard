package models

type User struct {
	UID       string   `json:"uid" firestore:"uid"`
	Email     string   `json:"email" firestore:"email"`
	Password  string   `json:"password,omitempty" firestore:"password"`
	UserType  string   `json:"userType" firestore:"userType"`
	Aadhar    string   `json:"aadhar,omitempty" firestore:"aadhar"`
	State     string   `json:"state,omitempty" firestore:"state"`
	City      string   `json:"city,omitempty" firestore:"city"`
	Pincode   string   `json:"pincode,omitempty" firestore:"pincode"`
	Name      string   `json:"name,omitempty" firestore:"name"`
	Age       int      `json:"age,omitempty" firestore:"age"`
	Gender    string   `json:"gender,omitempty" firestore:"gender"`
	BloodGroup string  `json:"bloodGroup,omitempty" firestore:"bloodGroup"`
	WalletAddr string  `json:"walletAddress,omitempty" firestore:"walletAddress"`
	CreatedAt  string  `json:"createdAt" firestore:"createdAt"`
}

type MedicalHistory struct {
	ID        string   `json:"id" firestore:"id"`
	PatientUID string  `json:"patientUid" firestore:"patientUid"`
	Date      string   `json:"date" firestore:"date"`
	Diagnosis string   `json:"diagnosis" firestore:"diagnosis"`
	Symptoms  []string `json:"symptoms" firestore:"symptoms"`
	Notes     string   `json:"notes" firestore:"notes"`
	Doctor    string   `json:"doctor" firestore:"doctor"`
	Severity  string   `json:"severity" firestore:"severity"`
}

type Medicine struct {
	Name     string `json:"name" firestore:"name"`
	Dosage   string `json:"dosage" firestore:"dosage"`
	Duration string `json:"duration" firestore:"duration"`
}

type Prescription struct {
	ID         string     `json:"id" firestore:"id"`
	PatientUID string     `json:"patientUid" firestore:"patientUid"`
	Date       string     `json:"date" firestore:"date"`
	Medicines  []Medicine `json:"medicines" firestore:"medicines"`
	IsActive   bool       `json:"isActive" firestore:"isActive"`
	TokenID    string     `json:"tokenId,omitempty" firestore:"tokenId"`
	DoctorUID  string     `json:"doctorUid,omitempty" firestore:"doctorUid"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
	UserType string `json:"userType"`
	UID      string `json:"uid"`
}

type RegisterRequest struct {
	Email           string `json:"email"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirmPassword"`
	UserType        string `json:"userType"`
	Aadhar          string `json:"aadhar"`
	State           string `json:"state"`
	City            string `json:"city"`
	Pincode         string `json:"pincode"`
	Name            string `json:"name,omitempty"`
}

type AuthResponse struct {
	Message string `json:"message"`
	User    *User  `json:"user,omitempty"`
	Token   string `json:"token,omitempty"`
}

type MintRequest struct {
	PatientAddress string `json:"patientAddress"`
	Medication     string `json:"medication"`
	Dosage         string `json:"dosage"`
}

type DispenseRequest struct {
	TokenID string `json:"tokenId"`
}

type BlockchainResponse struct {
	Message string `json:"message"`
	TokenID string `json:"tokenId,omitempty"`
	TxHash  string `json:"txHash,omitempty"`
}

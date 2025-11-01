# 🧩 Tech Task For SmartCode (Match Service)

A lightweight backend service built with **NestJS** and **TypeScript** that performs **matching between medical bookings and insurance claims** based on a defined set of business rules.

---

## 🚀 Features

- Match **bookings** and **claims** using patient, date, test, and insurance data.
- Implements both **required** and **optional** matching criteria.
- Returns a **1-to-1 mapping** of matches with a list of mismatched fields.
- Built using clean architecture, DTO validation, and dependency injection.
- Fully tested with **unit** and **manual tests**.

---

## 📁 Project Structure
````
TechTaskForSmartCode/
├── src/
│   ├── match/
│   │   ├── dto/
│   │   │   ├── match.request.dto.ts
│   │   │   └── match.response.dto.ts
│   │   ├── match.controller.ts
│   │   ├── match.service.ts
│   │   └── match.service.spec.ts
│   ├── app.module.ts
│   └── main.ts
├── jest.config.ts
├── package.json
├── README.md
├── tsconfig.json
└── .gitignore
````
-----

## 🧠 Matching Logic

### ✅ Required criteria
A booking and claim are considered candidates **only if**:
- `patient` fields are **equal**.
- `reservationDate` (booking) and `bookingDate` (claim) have the **same calendar day** in UTC.

### 🔍 Optional scoring (+1 each)
Each optional match increases the candidate’s score by 1:
- `test` — booking test matches claim medicalServiceCode via `testsMap`.
- `time` — exact hour and minute match (UTC).
- `insurance` — same insurance provider.

Candidates are sorted **by score (desc)** and matched greedily — ensuring a **1:1 relation** between booking and claim.

---

## ⚙️ Tech Stack
````
Language	TypeScript	Type-safe backend logic
Framework	NestJS	Modular, testable backend architecture
Validation	class-validator + class-transformer	DTO validation
Testing	Jest 	Unit testing
````

----

## 🧰 Installation
```bash
npm install
```
---
## ▶️ Running the app
```bash
npm run start
```
-----
## 🧪 Testing
Run all tests
```bash
npm test
```

-----

## 🧩 Example Request

**POST** `http://localhost:3000/match`

```json
{
  "bookings": [
    {
      "id": "booking_1",
      "patient": "patient_1",
      "test": "test_1",
      "insurance": "AON",
      "reservationDate": "2025-05-16T11:00:00.000Z"
    },
    {
      "id": "booking_7",
      "patient": "patient_7",
      "test": "test_1",
      "insurance": "AON",
      "reservationDate": "2025-05-15T10:30:00.000Z"
    },
    {
      "id": "booking_9",
      "patient": "patient_8",
      "test": "test_1",
      "insurance": "FASCHIM",
      "reservationDate": "2025-05-15T10:30:00.000Z"
    }
  ],
  "claims": [
    {
      "id": "claim_1",
      "medicalServiceCode": "medical_service_1",
      "bookingDate": "2025-05-15T10:33:00.000Z",
      "insurance": "AON",
      "patient": "patient_1"
    },
    {
      "id": "claim_9",
      "medicalServiceCode": "medical_service_2",
      "bookingDate": "2025-05-15T10:31:00.000Z",
      "insurance": "AON",
      "patient": "patient_8"
    },
    {
      "id": "claim_10",
      "medicalServiceCode": "medical_service_2",
      "bookingDate": "2025-05-15T00:00:00.000Z",
      "insurance": "FASCHIM",
      "patient": "patient_8"
    }
  ],
  "testsMap": [
    {
      "bookingTestId": "test_1",
      "claimTestId": "medical_service_1"
    },
    {
      "bookingTestId": "test_2",
      "claimTestId": "medical_service_2"
    }
  ]
}
```
Response:

```json
[
  {
    "claim": "claim_10",
    "booking": "booking_9",
    "mismatch": [
      "test",
      "time"
    ]
  }
]
```





## Prerequisites
- Java 17
- Maven 3.9+
- Node.js 18+ and npm
- Docker Desktop
<img width="769" height="700" alt="Screenshot 2026-03-23 at 9 10 35 PM" src="https://github.com/user-attachments/assets/618ec869-40eb-47ff-883d-3f154fe1d1c9" />


### Step 1 — Start Infrastructure
cd ~/Desktop/docuverify
docker compose up -d

The S3 bucket must be recreated after every Docker restart — LocalStack does not persist state.

```bash<img width="699" height="347" alt="Screenshot 2026-03-23 at 9 14 41 PM" src="https://github.com/user-attachments/assets/e2c8814a-390c-483b-8da4-2ee305ebe391" />
<img width="793" height="339" alt="Screenshot 2026-03-23 at 9 14 55 PM" src="https://github.com/user-attachments/assets/d315ab2b-d7ee-4a39-8807-8a92ab267ed4" />

docker exec docuverify-localstack-1 awslocal s3 mb s3://docuverify-documents
```

### Step 2 — Start the Backend
# macOS — set JAVA_HOME to Java 17 first
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
cd ~/Desktop/docuverify/backend
mvn clean spring-boot:run > /tmp/backend.log 2>&1 &
# Watch logs — wait for: Started DocuVerifyApplication
tail -f /tmp/backend.log
<img width="642" height="739" alt="Screenshot 2026-03-23 at 9 15 07 PM" src="https://github.com/user-attachments/assets/7d0cfe72-c630-4269-bd23-10e9d0797766" />
<img width="805" height="557" alt="Screenshot 2026-03-23 at 9 15 26 PM" src="https://github.com/user-attachments/assets/88bce538-72ed-4d08-8fcc-f498dc5a4172" />


### Step 3 — Start the Frontend
cd ~/Desktop/docuverify/frontend
npm install
npm run dev


Open **http://localhost:5173** in your browser.

### Step 4 — Upload a Document
1. Click **Upload** in the sidebar
2. Drag and drop a JPEG, PNG, or PDF (Driver's License, Passport, Student ID, or TX Power of Attorney)
3. Wait for AI processing — the app redirects to the Review page automatically
4. Review extracted fields, make any corrections, click **Confirm & Save**
5. Dashboard shows all documents grouped by status

## Resetting Test Data
Use the **Trash** button on any document in the Dashboard to delete and re-upload.
To wipe everything at once:
```bash
docker exec -it docuverify-postgres-1 psql -U docuverify -d docuverify \
  -c "TRUNCATE TABLE documents RESTART IDENTITY CASCADE;"
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Port 8080 already in use | `lsof -ti:8080 \| xargs kill -9` |
| NoSuchBucketException on upload | Recreate S3 bucket (Step 1 command) |
| Backend runs old code after changes | Use `mvn clean spring-boot:run` |
| AI returns UNKNOWN for all docs | Check API key and credits at console.anthropic.com |

## Prerequisites
- Java 17
- Maven 3.9+
- Node.js 18+ and npm
- Docker Desktop


### Step 1 — Start Infrastructure
cd ~/Desktop/docuverify
docker compose up -d

The S3 bucket must be recreated after every Docker restart — LocalStack does not persist state.

```bash
docker exec docuverify-localstack-1 awslocal s3 mb s3://docuverify-documents
```

### Step 2 — Start the Backend
# macOS — set JAVA_HOME to Java 17 first
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
cd ~/Desktop/docuverify/backend
mvn clean spring-boot:run > /tmp/backend.log 2>&1 &
# Watch logs — wait for: Started DocuVerifyApplication
tail -f /tmp/backend.log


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
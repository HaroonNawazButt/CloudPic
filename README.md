# CloudPic

A serverless photo gallery application built with React and AWS. CloudPic allows authenticated users to upload, view, and manage their personal photo collections.

## Features

- Google authentication using Amazon Cognito
- User management with Cognito groups
- Secure, private image storage using Amazon S3
- Photo metadata management using Amazon DynamoDB
- GraphQL API using AWS AppSync
- REST API using Amazon API Gateway and AWS Lambda
- User-specific photo access
- Responsive dark-themed interface

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- AWS Amplify JavaScript libraries

### AWS Services
- Amazon Cognito — Authentication and user groups
- AWS Lambda — Serverless backend functions
- Amazon API Gateway — REST API
- AWS AppSync — GraphQL API
- Amazon DynamoDB — Photo metadata
- Amazon S3 — Image storage
- Amazon CloudWatch — Logging and monitoring
- AWS Amplify Hosting — Frontend deployment (planned)

## Project Structure

```text
CloudPic/
├── backend/
│   └── photo-api/
│       ├── index.mjs
│       ├── package.json
│       └── package-lock.json
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Run Locally

Clone the repository:

```bash
git clone https://github.com/HaroonNawazButt/CloudPic.git
cd CloudPic
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Run linting:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

## Backend Dependencies

The Lambda backend source is located in `backend/photo-api/`.

Install its dependencies from that directory:

```bash
cd backend/photo-api
npm install
```

## Security

- Images are stored in a private S3 bucket.
- S3 public access is blocked.
- Authenticated users access their own photos.
- Temporary presigned URLs are used for image uploads and viewing.
- AWS credentials and other secrets must not be committed to the repository.

## Project Status

Frontend authentication, photo uploads, gallery retrieval, S3 storage, DynamoDB metadata, REST API, and GraphQL API have been implemented and tested.

Rename and delete functionality, GitHub Actions CI checks, Amplify Hosting deployment, and final monitoring verification are pending.

---

**CloudPic — Serverless Photo Gallery on AWS**
# CloudPic — Serverless Photo Gallery

CloudPic is a serverless photo gallery application built with React and AWS. It allows authenticated users to securely upload, view, rename, and delete their personal photo collections.

The application uses AWS managed services for authentication, storage, APIs, and deployment.

## Live Application

**Live URL:** https://main.d32p8oo9kcjjnd.amplifyapp.com

**GitHub Repository:** https://github.com/HaroonNawazButt/CloudPic

## Features

- Google authentication using Amazon Cognito
- User management through Cognito User Pools and Groups
- Automatic assignment of new users to the default Users group
- Secure image uploads to private Amazon S3 storage
- View, rename, and delete photos
- Photo metadata management using Amazon DynamoDB
- GraphQL API using AWS AppSync
- REST API using Amazon API Gateway and AWS Lambda
- User-specific photo access and authorization
- Temporary presigned URLs for secure image access
- Responsive dark-themed interface
- Automated frontend deployment through AWS Amplify Hosting

## Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- AWS Amplify JavaScript Libraries

### Backend and AWS Services

| AWS Service         | Purpose                                  |
| ------------------- | ---------------------------------------- |
| Amazon Cognito      | User authentication and group management |
| AWS Lambda          | Serverless backend functions             |
| Amazon API Gateway  | Authenticated REST API                   |
| AWS AppSync         | Authenticated GraphQL API                |
| Amazon DynamoDB     | Photo metadata storage                   |
| Amazon S3           | Private image storage                    |
| Amazon CloudWatch   | Lambda logging and monitoring            |
| AWS Amplify Hosting | Frontend hosting and deployment          |

### Development and DevOps

- Git and GitHub
- GitHub Actions
- ESLint
- Prettier
- Gitleaks
- CodeQL
- Snyk

## Application Architecture

CloudPic uses a serverless architecture in which the frontend communicates directly with AWS managed services.

1. Users authenticate through Google using Amazon Cognito.
2. Cognito manages user identities and group membership.
3. The frontend communicates with API Gateway and AWS AppSync using authenticated requests.
4. API Gateway invokes Lambda functions to generate temporary presigned S3 URLs.
5. Images are uploaded directly to the private S3 bucket.
6. AppSync communicates with DynamoDB to store and retrieve photo metadata.
7. The gallery retrieves metadata and obtains temporary URLs to display images.
8. Lambda execution logs are available through Amazon CloudWatch.
9. AWS Amplify Hosting serves the frontend application from the GitHub main branch.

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
├── .github/
│   └── workflows/
├── .gitignore
├── .prettierignore
├── .prettierrc.json
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Run Locally

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/HaroonNawazButt/CloudPic.git
cd CloudPic
```

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

### Run ESLint

```bash
npm run lint
```

### Check Code Formatting

```bash
npm run format:check
```

### Format Source Files

```bash
npm run format
```

### Create a Production Build

```bash
npm run build
```

## Backend Dependencies

The Lambda backend source code is located in `backend/photo-api/`.

Install its dependencies:

```bash
cd backend/photo-api
npm install
```

The backend is deployed separately as an AWS Lambda function. AWS Amplify Hosting handles the frontend deployment.

## Security

- Amazon S3 Block Public Access is enabled.
- Images are stored in a private S3 bucket.
- Authenticated API routes use Cognito JWT authorization.
- AppSync photo operations use Cognito User Pool authentication.
- Photo metadata access is restricted to the authenticated user's identity.
- Temporary presigned URLs are used for image uploads and viewing.
- Lambda execution permissions follow scoped IAM policies.
- AWS credentials, API secrets, and other sensitive information must never be committed to the repository.

## CI/CD and Code Quality

GitHub Actions is being configured to automatically execute the following checks on pushes and Pull Requests:

1. ESLint — JavaScript code linting.
2. Prettier — Code formatting verification.
3. Gitleaks — Secret detection.
4. CodeQL — Static application security analysis.
5. Snyk — Dependency vulnerability scanning.

AWS Amplify Hosting is connected to the GitHub repository and automatically builds and deploys changes pushed to the `main` branch.

## Project Status

| Component                          | Status      |
| ---------------------------------- | ----------- |
| React frontend                     | Completed   |
| Google authentication              | Completed   |
| Cognito user groups                | Completed   |
| Post Confirmation Lambda           | Completed   |
| Private S3 storage                 | Completed   |
| DynamoDB metadata storage          | Completed   |
| AppSync GraphQL API                | Completed   |
| API Gateway REST API               | Completed   |
| Photo upload and viewing           | Completed   |
| Photo rename and deletion          | Completed   |
| AWS Amplify deployment             | Completed   |
| GitHub Actions security checks     | In progress |
| CloudWatch monitoring verification | Pending     |

---

**CloudPic — Serverless Photo Gallery on AWS**

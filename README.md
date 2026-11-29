# CloudPic – Serverless Photo Gallery

CloudPic is a serverless photo gallery application built using React and AWS. It allows users to authenticate using Google, upload and manage their photos, and securely access their personal gallery.

The application uses AWS managed services for authentication, storage, APIs, database operations, hosting, and monitoring.

## Live Application

- **Live App:** https://main.d32p8oo9kcjjnd.amplifyapp.com
- **GitHub Repository:** https://github.com/HaroonNawazButt/CloudPic

## Features

- Google authentication using Amazon Cognito.
- Protected application routes.
- Cognito user groups (`Admins` and `Users`).
- Automatic assignment of newly registered users to the default `Users` group through a Post Confirmation Lambda trigger.
- Upload photos to private Amazon S3 storage.
- View uploaded photos using temporary pre-signed URLs.
- Rename and delete photos.
- Store photo metadata in Amazon DynamoDB.
- GraphQL operations through AWS AppSync.
- REST operations through Amazon API Gateway and AWS Lambda.
- User-specific photo access.
- Responsive dark-themed user interface.
- Automated CI checks using GitHub Actions.
- Application hosting and continuous deployment through AWS Amplify.
- Lambda execution monitoring through Amazon CloudWatch.

## Technology Stack

### Frontend

- React 19
- Vite 8
- Tailwind CSS 4
- React Router
- AWS Amplify JavaScript libraries

### AWS Services

- AWS Amplify Hosting
- Amazon Cognito
- AWS Lambda
- Amazon S3
- Amazon DynamoDB
- AWS AppSync
- Amazon API Gateway
- Amazon CloudWatch

### Development and CI/CD

- Node.js
- npm
- ESLint
- Prettier
- Git and GitHub
- GitHub Actions
- Gitleaks
- GitHub CodeQL
- Snyk

## Application Architecture

CloudPic uses a serverless architecture in which the frontend communicates with AWS services through authenticated APIs.

### Authentication

1. Users sign in using their Google accounts.
2. Amazon Cognito handles authentication through Google OAuth.
3. Cognito issues authentication tokens.
4. Protected frontend routes require an authenticated session.
5. A Post Confirmation Lambda trigger automatically assigns newly registered users to the `Users` group.

### Photo Management

1. The authenticated frontend requests an upload URL through Amazon API Gateway.
2. API Gateway validates the user's Cognito JWT.
3. The Photo API Lambda generates a pre-signed S3 upload URL.
4. The frontend uploads the image directly to the private S3 bucket.
5. Photo metadata is stored in DynamoDB through AppSync GraphQL mutations.
6. The gallery retrieves metadata through AppSync and obtains temporary viewing URLs through the REST API.
7. Rename operations update metadata, while delete operations remove the corresponding S3 object and metadata.

### Monitoring

AWS Lambda execution logs are sent to Amazon CloudWatch. The application uses CloudWatch logs to inspect API execution, errors, performance, and Post Confirmation user-group assignment.

## Project Structure

```text
CloudPic/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   └── photo-api/
│       ├── index.mjs
│       └── package.json
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .prettierignore
├── .prettierrc.json
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Local Development

### Prerequisites

- Node.js
- npm
- Git

### Installation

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

The application will be available at:

```text
http://localhost:5173
```

### Available Scripts

| Command                | Description                              |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Start the development server             |
| `npm run build`        | Build the production application         |
| `npm run preview`      | Preview the production build             |
| `npm run lint`         | Run ESLint                               |
| `npm run format`       | Format files using Prettier              |
| `npm run format:check` | Check formatting without modifying files |

## Continuous Integration and Deployment

GitHub Actions automatically runs the CI workflow on pushes and pull requests.

The workflow includes five checks:

1. **ESLint:** Checks JavaScript and React code for linting issues.
2. **Prettier:** Checks code formatting.
3. **Gitleaks:** Scans the repository for accidentally committed secrets.
4. **CodeQL:** Performs static code security analysis.
5. **Snyk:** Scans project dependencies for vulnerabilities.

AWS Amplify is connected to the GitHub repository. Changes pushed to the `main` branch automatically trigger a new frontend build and deployment.

## Security

- Authentication is managed by Amazon Cognito.
- Protected REST API routes use Cognito JWT authorization.
- AppSync uses Cognito User Pool authentication.
- The S3 bucket is private, with public access blocked.
- Temporary pre-signed URLs provide controlled access to uploaded images.
- Lambda execution roles provide the required AWS permissions.
- GitHub Actions performs secret and dependency vulnerability scanning.

## Deployment

CloudPic is deployed through AWS Amplify Hosting.

- **Application:** https://main.d32p8oo9kcjjnd.amplifyapp.com
- **Source Repository:** https://github.com/HaroonNawazButt/CloudPic

The frontend is hosted by AWS Amplify, while authentication, APIs, storage, database operations, and monitoring are handled by the configured AWS services.

## Project Status

**Completed**

The application has been integrated with AWS services, deployed through AWS Amplify, and tested with its authentication, photo management, API, and CI workflows.

The GitHub Actions pipeline includes all five required checks, and Lambda execution logs are available through Amazon CloudWatch.

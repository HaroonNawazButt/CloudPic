
import { fetchAuthSession } from 'aws-amplify/auth'

const API_URL =
  'https://brc6iyfyai.execute-api.ap-south-1.amazonaws.com'

// Retrieve the authenticated user's Cognito ID token.
async function getAuthToken() {
  const session = await fetchAuthSession()
  const idToken = session.tokens?.idToken?.toString()

  if (!idToken) {
    throw new Error('Authentication required. Please sign in again.')
  }

  return idToken
}

// Make an authenticated request to API Gateway.
async function authenticatedRequest(path, options = {}) {
  const idToken = await getAuthToken()

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
      Authorization: `Bearer ${idToken}`,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.message || `API request failed with status ${response.status}.`,
    )
  }

  return data
}

// Request a temporary S3 upload URL.
export async function getUploadUrl(file) {
  if (!file) {
    throw new Error('Please select an image first.')
  }

  const result = await authenticatedRequest('/photos/upload-url', {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type,
    }),
  })

  return result
}

// Upload the actual image directly to Amazon S3.
export async function uploadFileToS3(uploadUrl, file) {
  if (!uploadUrl || !file) {
    throw new Error('Upload URL or image file is missing.')
  }

  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  })

  if (!response.ok) {
    throw new Error(
      `S3 upload failed with status ${response.status}.`,
    )
  }

  return true
}

// Request a temporary S3 viewing URL.
export async function getPhotoViewUrl(s3Key) {
  if (!s3Key) {
    throw new Error('S3 object key is required.')
  }

  const result = await authenticatedRequest(
    `/photos/view-url?key=${encodeURIComponent(s3Key)}`,
    {
      method: 'GET',
    },
  )

  return result.viewUrl
}


// Delete an image from the authenticated user's S3 folder.
export async function deletePhotoFromS3(s3Key) {
  if (!s3Key) {
    throw new Error('S3 object key is required.')
  }

  return authenticatedRequest('/photos/delete', {
    method: 'DELETE',
    body: JSON.stringify({ s3Key }),
  })
}
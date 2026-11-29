
import { randomUUID } from 'node:crypto'
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const s3 = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
})

const BUCKET_NAME = process.env.BUCKET_NAME

const response = (statusCode, body) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization,content-type',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  },
  body: JSON.stringify(body),
})

export const handler = async (event) => {
  try {
    if (event.requestContext?.http?.method === 'OPTIONS') {
      return response(204, {})
    }

    if (!BUCKET_NAME) {
      throw new Error('BUCKET_NAME environment variable is missing.')
    }

    // Get the authenticated user's Cognito identity.
    const claims = event.requestContext?.authorizer?.jwt?.claims
    const userId = claims?.sub

    if (!userId) {
      return response(401, { message: 'Authentication required.' })
    }

    const method = event.requestContext?.http?.method
    const path = event.rawPath

    // Generate an S3 upload URL.
    if (method === 'POST' && path === '/photos/upload-url') {
      const body = JSON.parse(event.body || '{}')
      const { fileName, contentType } = body

      if (
        typeof fileName !== 'string' ||
        !fileName.trim() ||
        fileName.length > 255
      ) {
        return response(400, { message: 'A valid fileName is required.' })
      }

      if (
        typeof contentType !== 'string' ||
        !contentType.startsWith('image/')
      ) {
        return response(400, { message: 'Only image files are allowed.' })
      }

      const safeFileName = fileName.trim().replace(/[^a-zA-Z0-9._-]/g, '_')
      const photoId = randomUUID()
      const s3Key = `users/${userId}/${photoId}-${safeFileName}`

      const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: s3Key,
        ContentType: contentType,
      })

      const uploadUrl = await getSignedUrl(s3, command, {
        expiresIn: 300,
      })

      return response(200, {
        message: 'Upload URL generated successfully.',
        photoId,
        uploadUrl,
        s3Key,
        expiresIn: 300,
      })
    }

    // Generate an S3 viewing URL.
    if (method === 'GET' && path === '/photos/view-url') {
      const s3Key = event.queryStringParameters?.key

      if (!s3Key) {
        return response(400, {
          message: 'The key query parameter is required.',
        })
      }

      // Users can only access images stored under their own folder.
      if (!s3Key.startsWith(`users/${userId}/`)) {
        return response(403, { message: 'You cannot access this image.' })
      }

      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: s3Key,
      })

      const viewUrl = await getSignedUrl(s3, command, {
        expiresIn: 300,
      })

      return response(200, {
        message: 'Viewing URL generated successfully.',
        viewUrl,
        expiresIn: 300,
      })
    }

    // Delete an image from the authenticated user's S3 folder.
    if (method === 'DELETE' && path === '/photos/delete') {
      const body = JSON.parse(event.body || '{}')
      const { s3Key } = body

      if (typeof s3Key !== 'string' || !s3Key.trim()) {
        return response(400, { message: 'A valid S3 key is required.' })
      }

      // Users can only delete images from their own folder.
      if (!s3Key.startsWith(`users/${userId}/`)) {
        return response(403, {
          message: 'You cannot delete another user’s image.',
        })
      }

      const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: s3Key,
      })

      await s3.send(command)

      console.log(`Successfully deleted S3 object: ${s3Key}`)

      return response(200, {
        message: 'Photo deleted successfully from S3.',
        s3Key,
      })
    }

    return response(404, { message: 'Route not found.' })
  } catch (error) {
    console.error('CloudPic Photo API error:', error)

    return response(500, {
      message: 'An internal server error occurred.',
    })
  }
}

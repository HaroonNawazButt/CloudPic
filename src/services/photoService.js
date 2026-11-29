
import { generateClient } from 'aws-amplify/api'

const client = generateClient()

// 1. Retrieve the signed-in user's photos
const LIST_MY_PHOTOS = /* GraphQL */ `
  query ListMyPhotos($limit: Int, $nextToken: String) {
    listMyPhotos(limit: $limit, nextToken: $nextToken) {
      items {
        photoId
        userId
        fileName
        s3Key
        contentType
        uploadedAt
      }
      nextToken
    }
  }
`

// 2. Create a photo metadata record
const CREATE_PHOTO = /* GraphQL */ `
  mutation CreatePhoto($input: CreatePhotoInput!) {
    createPhoto(input: $input) {
      photoId
      userId
      fileName
      s3Key
      contentType
      uploadedAt
    }
  }
`

// 3. Delete a photo metadata record
const DELETE_PHOTO = /* GraphQL */ `
  mutation DeletePhoto($photoId: ID!) {
    deletePhoto(photoId: $photoId) {
      photoId
      fileName
      userId
    }
  }
`
const RENAME_PHOTO = /* GraphQL */ `
  mutation RenamePhoto($photoId: ID!, $fileName: String!) {
    renamePhoto(photoId: $photoId, fileName: $fileName) {
      photoId
      userId
      fileName
      s3Key
      contentType
      uploadedAt
    }
  }
`

// Retrieve photos
export async function listMyPhotos(limit = 20, nextToken = null) {
  try {
    const response = await client.graphql({
      query: LIST_MY_PHOTOS,
      variables: {
        limit,
        nextToken,
      },
    })

    return response.data.listMyPhotos
  } catch (error) {
    console.error('Unable to retrieve photos:', error)
    throw error
  }
}

// Create a temporary test photo record
export async function createTestPhoto() {
  try {
    const response = await client.graphql({
      query: CREATE_PHOTO,
      variables: {
        input: {
          photoId: crypto.randomUUID(),
          fileName: 'cloudpic-test-photo.jpg',
          s3Key: 'test-uploads/cloudpic-test-photo.jpg',
          contentType: 'image/jpeg',
        },
      },
    })

    return response.data.createPhoto
  } catch (error) {
    console.error('Unable to create test photo:', error)
    throw error
  }
}



export async function createPhoto({ photoId, fileName, s3Key, contentType }) {
  try {
    const response = await client.graphql({
      query: CREATE_PHOTO,
      variables: {
        input: {
          photoId,
          fileName,
          s3Key,
          contentType,
        },
      },
    })

    return response.data.createPhoto
  } catch (error) {
    console.error('Unable to save photo metadata:', error)
    throw error
  }
}


// Delete a photo's metadata from DynamoDB through AppSync.
export async function deletePhotoMetadata(photoId) {
  if (!photoId) {
    throw new Error('Photo ID is required.')
  }

  try {
    const response = await client.graphql({
      query: DELETE_PHOTO,
      variables: { photoId },
    })

    return response.data.deletePhoto
  } catch (error) {
    console.error('Unable to delete photo metadata:', error)
    throw error
  }
}

export async function renamePhoto(photoId, fileName) {
  try {
    const response = await client.graphql({
      query: RENAME_PHOTO,
      variables: {
        photoId,
        fileName,
      },
    })

    return response.data.renamePhoto
  } catch (error) {
    console.error('Unable to rename photo:', error)
    throw error
  }
}

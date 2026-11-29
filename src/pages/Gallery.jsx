import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchAuthSession } from 'aws-amplify/auth'

import Button from '../components/Button'
import LogoutButton from '../components/LogoutButton'

import {
  createPhoto,
  listMyPhotos,
  renamePhoto,
  deletePhotoMetadata,
} from '../services/photoService'

import {
  deletePhotoFromS3,
  getPhotoViewUrl,
  getUploadUrl,
  uploadFileToS3,
} from '../services/restApiService'

function Gallery() {
  const [photos, setPhotos] = useState([])
  const [galleryLoading, setGalleryLoading] = useState(true)
  const [galleryError, setGalleryError] = useState('')

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [uploadError, setUploadError] = useState('')

  const [editingPhotoId, setEditingPhotoId] = useState(null)
  const [newFileName, setNewFileName] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [renameError, setRenameError] = useState('')

  const [deletingPhotoId, setDeletingPhotoId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  function handleStartRename(photo) {
    setEditingPhotoId(photo.photoId)
    setNewFileName(photo.fileName)
    setRenameError('')
  }

  function handleCancelRename() {
    setEditingPhotoId(null)
    setNewFileName('')
    setRenameError('')
  }

  async function handleRename(photoId) {
    const trimmedName = newFileName.trim()

    if (!trimmedName) {
      setRenameError('Filename cannot be empty.')
      return
    }

    if (trimmedName.length > 255) {
      setRenameError('Filename cannot exceed 255 characters.')
      return
    }

    setRenaming(true)
    setRenameError('')

    try {
      await renamePhoto(photoId, trimmedName)

      setPhotos((currentPhotos) =>
        currentPhotos.map((photo) =>
          photo.photoId === photoId
            ? { ...photo, fileName: trimmedName }
            : photo,
        ),
      )

      handleCancelRename()
    } catch (error) {
      console.error('Photo rename failed:', error)
      setRenameError(
        error.errors?.[0]?.message ||
          error.message ||
          'Unable to rename photo. Please try again.',
      )
    } finally {
      setRenaming(false)
    }
  }

  async function handleDeletePhoto(photo) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${photo.fileName}"?`,
    )

    if (!confirmed) return

    setDeletingPhotoId(photo.photoId)
    setDeleteError('')

    try {
      // First, delete the actual image from Amazon S3.
      await deletePhotoFromS3(photo.s3Key)

      // Then, delete its metadata from DynamoDB through AppSync.
      await deletePhotoMetadata(photo.photoId)

      // Remove the deleted photo from the current gallery.
      setPhotos((currentPhotos) =>
        currentPhotos.filter(
          (currentPhoto) => currentPhoto.photoId !== photo.photoId,
        ),
      )
    } catch (error) {
      console.error('Photo deletion failed:', error)

      setDeleteError(
        error.errors?.[0]?.message ||
          error.message ||
          'Unable to delete photo. Please try again.',
      )
    } finally {
      setDeletingPhotoId(null)
    }
  }
  const loadGallery = useCallback(async () => {
    try {
      const session = await fetchAuthSession()
      const userId = session.tokens?.idToken?.payload?.sub

      if (!userId) {
        throw new Error('Unable to identify the authenticated user.')
      }

      const result = await listMyPhotos()

      // Only display metadata whose S3 key belongs to the signed-in user.
      const userPhotos = result.items.filter((photo) =>
        photo.s3Key?.startsWith(`users/${userId}/`),
      )

      const photosWithUrls = await Promise.all(
        userPhotos.map(async (photo) => ({
          ...photo,
          image: await getPhotoViewUrl(photo.s3Key),
        })),
      )

      setPhotos(photosWithUrls)
      setGalleryError('')
      return true
    } catch (error) {
      console.error('Unable to load gallery:', error)
      setGalleryError(
        error.errors?.[0]?.message ||
          error.message ||
          'Unable to load your photos. Please try again.',
      )
      return false
    } finally {
      setGalleryLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    Promise.resolve().then(() => {
      if (!cancelled) {
        loadGallery()
      }
    })

    return () => {
      cancelled = true
    }
  }, [loadGallery])

  function handleFileChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file.')
      event.target.value = ''
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setUploadError('')
    setUploadMessage('')
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function handleAddPhoto() {
    if (!selectedFile) {
      setUploadError('Please select an image first.')
      return
    }

    setUploading(true)
    setUploadMessage('')
    setUploadError('')

    try {
      // 1. Request an authenticated presigned S3 upload URL.
      const uploadData = await getUploadUrl(selectedFile)

      // 2. Upload the image directly to the private S3 bucket.
      await uploadFileToS3(uploadData.uploadUrl, selectedFile)

      // 3. Save the image metadata through the authenticated AppSync API.
      const savedPhoto = await createPhoto({
        photoId: uploadData.photoId,
        fileName: selectedFile.name,
        s3Key: uploadData.s3Key,
        contentType: selectedFile.type,
      })

      console.log('Photo uploaded successfully:', {
        photoId: savedPhoto.photoId,
        fileName: savedPhoto.fileName,
      })

      setGalleryLoading(true)
      await loadGallery()
      setUploadMessage('Your photo was uploaded successfully.')

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }

      setSelectedFile(null)
      setPreviewUrl(null)

      const fileInput = document.getElementById('photo-upload-input')
      if (fileInput) {
        fileInput.value = ''
      }
    } catch (error) {
      console.error('Photo upload failed:', error)
      setUploadError(
        error.errors?.[0]?.message ||
          error.message ||
          'Unable to upload your photo. Please try again.',
      )
    } finally {
      setUploading(false)
    }
  }

  function handleClosePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setSelectedFile(null)
    setPreviewUrl(null)
    setUploadError('')

    const fileInput = document.getElementById('photo-upload-input')
    if (fileInput) {
      fileInput.value = ''
    }
  }

  async function handleRetry() {
    setGalleryLoading(true)
    setGalleryError('')
    await loadGallery()
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            Cloud<span className="text-blue-500">Pic</span>
          </Link>

          <nav className="flex items-center gap-5 text-sm text-slate-400">
            <Link to="/" className="font-medium text-blue-400">
              Gallery
            </Link>
            <Link to="/profile" className="transition hover:text-white">
              Profile
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <section className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
              Your personal space
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Gallery
            </h1>
            <p className="mt-3 max-w-xl text-slate-400">
              Keep your favorite moments together in one secure place.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500">
            <span className="mr-2 text-lg">+</span>
            Upload photo
            <input
              id="photo-upload-input"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </section>

        {(uploadMessage || uploadError) && (
          <div
            role={uploadError ? 'alert' : 'status'}
            className={`mb-6 rounded-xl border p-4 text-sm ${
              uploadError
                ? 'border-red-700/50 bg-red-950/30 text-red-300'
                : 'border-emerald-700/50 bg-emerald-950/30 text-emerald-300'
            }`}
          >
            {uploadError || uploadMessage}
          </div>
        )}

        {previewUrl && (
          <section className="mb-10 rounded-2xl border border-blue-500/30 bg-slate-900 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Photo preview</h2>
                <p className="mt-1 break-all text-sm text-slate-400">
                  {selectedFile?.name}
                </p>
              </div>
              <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                Ready to upload
              </span>
            </div>

            <img
              src={previewUrl}
              alt="Selected photo preview"
              className="mb-6 max-h-[28rem] w-full rounded-xl bg-slate-950 object-contain"
            />

            <div className="flex flex-wrap gap-3">
              <Button onClick={handleAddPhoto} disabled={uploading}>
                {uploading ? 'Uploading to AWS...' : 'Upload to CloudPic'}
              </Button>
              <Button
                variant="secondary"
                onClick={handleClosePreview}
                disabled={uploading}
              >
                Cancel
              </Button>
            </div>
          </section>
        )}

        <section>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">Your photos</h2>
              {!galleryLoading && !galleryError && (
                <p className="mt-1 text-sm text-slate-400">
                  {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleRetry}
              disabled={galleryLoading}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-slate-500 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {galleryLoading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {galleryLoading && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-16 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-blue-500" />
              <p className="text-slate-400">Loading your photos...</p>
            </div>
          )}

          {!galleryLoading && galleryError && (
            <div className="rounded-xl border border-red-800/60 bg-red-950/20 px-6 py-10 text-center">
              <h3 className="text-lg font-semibold text-red-300">
                We couldn't load your gallery
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
                {galleryError}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-5 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium transition hover:bg-slate-700"
              >
                Try again
              </button>
            </div>
          )}

          {!galleryLoading && !galleryError && photos.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-2xl">
                <span aria-hidden="true">▧</span>
              </div>
              <h3 className="text-xl font-semibold">Your gallery is empty</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
                Your photos will appear here. Upload your first picture to get
                started.
              </p>
            </div>
          )}

          {!galleryLoading && !galleryError && photos.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {photos.map((photo) => (
                <article
                  key={photo.photoId}
                  className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition duration-200 hover:-translate-y-1 hover:border-slate-600"
                >
                  <div className="overflow-hidden bg-slate-950">
                    <img
                      src={photo.image}
                      alt={photo.fileName}
                      loading="lazy"
                      className="h-56 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  {deleteError && (
                    <p role="alert" className="mb-4 text-sm text-red-400">
                      {deleteError}
                    </p>
                  )}

                  <div className="p-4">
                    {editingPhotoId === photo.photoId ? (
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={newFileName}
                          onChange={(event) =>
                            setNewFileName(event.target.value)
                          }
                          maxLength={255}
                          disabled={renaming}
                          autoFocus
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                          aria-label="New photo filename"
                        />

                        {renameError && (
                          <p role="alert" className="text-sm text-red-400">
                            {renameError}
                          </p>
                        )}

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleRename(photo.photoId)}
                            disabled={renaming}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                          >
                            {renaming ? 'Saving...' : 'Save'}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelRename}
                            disabled={renaming}
                            className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium hover:bg-slate-700 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3
                          className="truncate font-semibold"
                          title={photo.fileName}
                        >
                          {photo.fileName}
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          Uploaded{' '}
                          {new Date(photo.uploadedAt).toLocaleDateString()}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleStartRename(photo)}
                          className="mt-4 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
                        >
                          Rename
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo)}
                          disabled={deletingPhotoId === photo.photoId}
                          className="mt-3 w-full rounded-lg border border-red-500/30 px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingPhotoId === photo.photoId
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default Gallery

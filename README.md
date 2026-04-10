# S Square Realty - Full Stack Real Estate App

Premium real estate application built with React (Vite), Firebase Firestore, and Firebase Auth.

## Features

- Property listing home page with search and filters
- Property details page with image gallery, map embed, and inquiry form
- Lead generation flow that stores inquiries in Firestore
- Admin login and protected dashboard
- Property CRUD management (add, edit, delete)
- Inquiry management (mark as contacted, delete)
- WhatsApp integration with prefilled property message
- Call button (`tel:`)
- Mobile-first responsive UI with white/black/gold design system
- Lazy-loaded routes and images

## Tech Stack

- Frontend: React + Vite + Tailwind CSS
- Backend services: Firebase Firestore + Firebase Auth
- Optional image provider: Cloudinary (store image URL + `public_id`)

## Project Structure

```text
src/
	components/
	pages/
	services/
	context/
	config/
```

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env template and fill Firebase credentials:

```bash
cp .env.example .env
```

3. Start development server:

```bash
npm run dev
```

## Firebase Configuration

### Collections

- `properties`
- `inquiries`
- `admins`

### Admin Access

For every admin user, create a document in `admins` using the Firebase Auth `uid` as the document ID:

```json
{
	"isAdmin": true
}
```

Only users with this document can access `/admin/dashboard`.

### Firestore Rules

Use [firestore.rules](firestore.rules) from this repo.

## Property Images

In the admin dashboard, use the **Upload Images** button to open the Cloudinary widget and attach multiple images to a property.

Set these environment variables in your local `.env` file:

```bash
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

Uploaded images are stored on each property as an `images` array with objects in the form `{ imageUrl, public_id }`.

## Build

```bash
npm run build
```

## Notes

- If the Cloudinary widget does not open, verify the script is loading and the env vars above are set.
- The app is optimized for lead capture and admin follow-up workflow.

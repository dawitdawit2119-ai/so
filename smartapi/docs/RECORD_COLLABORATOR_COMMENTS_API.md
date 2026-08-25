# Record Collaborator Comments - Frontend Integration Guide

## Overview

This document outlines the frontend integration for the Record Collaborator Comments feature. This allows team members (collaborators) to comment on records during the team signature review process.

## Feature Rules

### When Comments Can Be Created
- Record status must be: **`team_signature`** or **`team_rejected`**
- User must be a **collaborator** on the record
- Each collaborator can only have **one comment per record content version**
- Comments are automatically linked to the current record content version

### Key Data Flow
1. User navigates to a record in team signature/rejection status
2. System checks if user is a collaborator
3. User can view existing comments from other collaborators
4. User can create a new comment (if they haven't already for this content version)
5. User can edit their comment (only comment text can be modified)
6. Comments display the collaborator's employee name

---

## API Endpoints

### 1. Create Comment
**Create a new comment on a record.**

```
POST /api/record-collaborator-comments
```

#### Request Body
```json
{
  "recordId": "uuid",
  "comment": "string (required, max 65535 characters)"
}
```

#### Request Headers
```
Authorization: Bearer {token}
Content-Type: application/json
```

#### Response (201 Created)
```json
{
  "id": "uuid",
  "recordId": "uuid",
  "comment": "string",
  "recordCollaboratorId": "uuid",
  "recordContentId": "uuid",
  "createdAt": "2026-05-11T17:05:04.966Z",
  "updatedAt": "2026-05-11T17:05:04.966Z",
  "amharicCreatedAt": "ግንቦት 03/2018 - 02:05 ማታ",
  "amharicUpdatedAt": null
}
```

#### Error Responses

| Status | Error Code | Message |
|--------|-----------|---------|
| 400 | `collaborator_not_found` | User is not a collaborator on this record |
| 400 | `record_content_not_found` | Record content not found |
| 400 | `record_status_not_allowed_for_comments` | Record status is not team_signature or team_rejected |
| 409 | Unique Constraint | User has already commented on this record content version |
| 422 | Validation Error | Invalid request body |

#### Notes
- `recordCollaboratorId` is automatically determined from the current user
- `recordContentId` is automatically set to the current record content version
- User is authenticated via JWT token
- No need to provide `recordCollaboratorId` or `recordContentId` in request

---

### 2. Update Comment
**Update an existing comment (text only).**

```
PUT /api/record-collaborator-comments/{id}
```

#### URL Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| id | uuid | Comment ID |

#### Request Body
```json
{
  "comment": "string (required, max 65535 characters)"
}
```

#### Request Headers
```
Authorization: Bearer {token}
Content-Type: application/json
```

#### Response (200 OK)
```json
{
  "id": "uuid",
  "recordId": "uuid",
  "comment": "string (updated)",
  "recordCollaboratorId": "uuid",
  "recordContentId": "uuid",
  "createdAt": "2026-05-11T17:05:04.966Z",
  "updatedAt": "2026-05-11T17:05:10.123Z",
  "amharicCreatedAt": "ግንቦት 03/2018 - 02:05 ማታ",
  "amharicUpdatedAt": "ግንቦት 03/2018 - 02:05 ማታ"
}
```

#### Error Responses

| Status | Error Code | Message |
|--------|-----------|---------|
| 400 | `collaborator_not_found` | User is not a collaborator on this record |
| 400 | `record_content_not_found` | Record content not found |
| 400 | `record_status_not_allowed_for_comments` | Record status changed, no longer team_signature or team_rejected |
| 404 | Not Found | Comment does not exist |
| 422 | Validation Error | Invalid request body |

#### Notes
- Only the comment text can be updated
- `recordCollaboratorId` and `recordContentId` cannot be modified
- Timestamps are automatically updated
- User must be the original commenter (implied - determined by JWT)

---

### 3. Get My Comments for Record
**Fetch all comments created by the current user for a specific record content.**

```
GET /api/record-collaborator-comments/my-comments/{recordCollaboratorId}
```

#### URL Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| recordCollaboratorId | uuid | The collaborator ID (user's collaboration on the record) |

#### Request Headers
```
Authorization: Bearer {token}
```

#### Response (200 OK)
```json
[
  {
    "id": "uuid",
    "comment": "string",
    "createdAt": "2026-05-11T17:05:04.966Z",
    "updatedAt": "2026-05-11T17:05:04.966Z",
    "amharicCreatedAt": "ግንቦት 03/2018 - 02:05 ማታ",
    "amharicUpdatedAt": null,
    "emp": {
      "id": "uuid",
      "name": {
        "am": "ኢንግሊዝ ኢሞምሞሪ",
        "en": "Ingliz Emommorry"
      }
    }
  }
]
```

#### Error Responses

| Status | Error Code | Message |
|--------|-----------|---------|
| 404 | Not Found | Collaborator not found |
| 401 | Unauthorized | Invalid or expired token |

#### Notes
- Returns array of comments (usually 0 or 1 per content version)
- Sorted by creation date (newest first)
- Includes employee name for display
- No pagination parameters

---

### 4. List Comments for Record Collaborator
**Fetch all comments for a specific collaborator (with pagination).**

```
GET /api/record-collaborator-comments/list/{recordCollaboratorId}
```

#### URL Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| recordCollaboratorId | uuid | The collaborator ID |

#### Query Parameters
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| skip | integer | 0 | Number of records to skip |
| take | integer | 10 | Number of records to return |
| order | string | `createdAt:DESC` | Sort field and direction |

#### Request Headers
```
Authorization: Bearer {token}
```

#### Response (200 OK)
```json
{
  "count": 5,
  "items": [
    {
      "id": "uuid",
      "recordId": "uuid",
      "comment": "string",
      "recordCollaboratorId": "uuid",
      "recordContentId": "uuid",
      "createdAt": "2026-05-11T17:05:04.966Z",
      "updatedAt": "2026-05-11T17:05:04.966Z",
      "amharicCreatedAt": "ግንቦት 03/2018 - 02:05 ማታ",
      "amharicUpdatedAt": null,
      "emp": {
        "id": "uuid",
        "name": {
          "am": "ኢንግሊዝ ኢሞምሞሪ",
          "en": "Ingliz Emommorry"
        }
      }
    }
  ]
}
```

#### Error Responses

| Status | Error Code | Message |
|--------|-----------|---------|
| 404 | Not Found | Collaborator not found |
| 401 | Unauthorized | Invalid or expired token |

#### Notes
- Paginated response with `count` and `items`
- Includes employee information
- Sorted by creation date by default

---

### 5. Get Comment Detail
**Fetch a single comment by ID.**

```
GET /api/record-collaborator-comments/{id}
```

#### URL Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| id | uuid | Comment ID |

#### Request Headers
```
Authorization: Bearer {token}
```

#### Response (200 OK)
```json
{
  "id": "uuid",
  "recordId": "uuid",
  "comment": "string",
  "recordCollaboratorId": "uuid",
  "recordContentId": "uuid",
  "createdAt": "2026-05-11T17:05:04.966Z",
  "updatedAt": "2026-05-11T17:05:04.966Z",
  "amharicCreatedAt": "ግንቦት 03/2018 - 02:05 ማታ",
  "amharicUpdatedAt": null
}
```

#### Error Responses

| Status | Error Code | Message |
|--------|-----------|---------|
| 404 | Not Found | Comment does not exist |
| 401 | Unauthorized | Invalid or expired token |

---

### 6. Delete Comment
**Delete a comment.**

```
DELETE /api/record-collaborator-comments/{id}
```

#### URL Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| id | uuid | Comment ID |

#### Request Headers
```
Authorization: Bearer {token}
```

#### Response (200 OK)
```json
{
  "affected": 1
}
```

#### Error Responses

| Status | Error Code | Message |
|--------|-----------|---------|
| 404 | Not Found | Comment does not exist |
| 401 | Unauthorized | Invalid or expired token |

#### Notes
- Only returns the number of deleted records
- Soft delete or hard delete based on system configuration

---

## Frontend Implementation Flow

### 1. Display Comments Section
When viewing a record in `team_signature` or `team_rejected` status:

```
1. Fetch record collaborators for the record
2. Check if current user is in the collaborators list
3. If yes, show "Add Comment" button
4. If no, show read-only comments view
```

### 2. Load Existing Comments
```
1. Get recordCollaboratorId for current user
2. Call "Get My Comments for Record" endpoint
3. Display user's comment(s)
4. Call "List Comments for Record Collaborator" to show all comments
```

### 3. Create Comment
```
1. User clicks "Add Comment" button
2. Validate:
   - Record status is still team_signature or team_rejected
   - User is still a collaborator
   - User hasn't already commented on this version
3. Submit POST request with recordId and comment text
4. On success: refresh comments list
5. On error: display error message (especially for duplicate comment)
```

### 4. Edit Comment
```
1. User clicks edit on their comment
2. Open edit form with current comment text
3. Submit PUT request with updated comment
4. On success: update UI with new timestamp
5. On error: display error message
```

### 5. Delete Comment
```
1. User clicks delete on their comment
2. Show confirmation dialog
3. Submit DELETE request
4. On success: remove comment from UI
5. On error: display error message
```

---

## UI/UX Considerations

### Comment Display Card
```
┌─────────────────────────────────────┐
│ 👤 Employee Name                    │
│ ◀ 2 hours ago                       │
│                                     │
│ This is the comment text that the   │
│ collaborator has written.           │
│                                     │
│ [Edit]  [Delete]                    │
└─────────────────────────────────────┘
```

### State Management
- Store `recordCollaboratorId` in component state
- Cache comments to avoid redundant API calls
- Refresh on record status change
- Show loading states during API calls

### Error Handling
- Show user-friendly error messages
- Handle status code 409 (duplicate comment) specially
- Retry mechanism for failed requests
- Display validation errors clearly

### Permissions
- Hide "Add Comment" button if:
  - Record status is not `team_signature` or `team_rejected`
  - User is not a collaborator
  - User has already commented on current content version
- Show read-only view if user is not a collaborator
- Allow edit/delete only on own comments

---

## Status Code Summary

| Code | Meaning |
|------|---------|
| 200 | Success (GET, PUT, DELETE) |
| 201 | Comment created successfully |
| 400 | Bad request (validation error, business rule violation) |
| 401 | Unauthorized (invalid token) |
| 404 | Resource not found |
| 409 | Conflict (duplicate comment on same content version) |
| 422 | Unprocessable entity (validation error) |

---

## Authentication Notes

All endpoints require:
- Valid JWT token in `Authorization: Bearer {token}` header
- Token must contain user information:
  - `employee.position.employeePositionId` - for collaborator lookup
  - `id` - for user identification

---

## Data Model Notes

### RecordCollaboratorComments
```
- id: UUID (primary key)
- recordId: UUID (which record)
- comment: Text (the comment content)
- recordCollaboratorId: UUID (FK - which collaborator)
- recordContentId: UUID (FK - which content version)
- createdAt: Timestamp
- updatedAt: Timestamp
- amharicCreatedAt: String (localized date)
- amharicUpdatedAt: String (localized date)

Unique Constraint: (recordContentId, recordCollaboratorId)
- Ensures one comment per collaborator per content version
```

### Related Models
- **RecordCollaborator** - User's collaboration role on a record
- **RecordContent** - Specific version of record content
- **Record** - The parent record document

---

## Example Frontend Component (React)

```typescript
// Fetch comments
const recordCollaboratorId = user.recordCollaboratorId; // From context/state
const { data: comments } = useFetch(
  `/api/record-collaborator-comments/my-comments/${recordCollaboratorId}`
);

// Create comment
const createComment = async (text) => {
  try {
    const response = await fetch('/api/record-collaborator-comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recordId, comment: text })
    });
    
    if (!response.ok) {
      const error = await response.json();
      if (response.status === 409) {
        showError('You have already commented on this version');
      } else if (error.message === 'collaborator_not_found') {
        showError('You are not a collaborator on this record');
      } else if (error.message === 'record_status_not_allowed_for_comments') {
        showError('Comments can only be added when record is in team review');
      }
    } else {
      refreshComments();
    }
  } catch (error) {
    showError('Failed to create comment');
  }
};

// Update comment
const updateComment = async (id, text) => {
  const response = await fetch(`/api/record-collaborator-comments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ comment: text })
  });
  
  if (response.ok) refreshComments();
};

// Delete comment
const deleteComment = async (id) => {
  const response = await fetch(`/api/record-collaborator-comments/${id}`, {
    method: 'DELETE'
  });
  
  if (response.ok) refreshComments();
};
```

---

## Testing Checklist

- [ ] Create comment when record is in `team_signature` status
- [ ] Create comment when record is in `team_rejected` status
- [ ] Prevent comment creation when not a collaborator
- [ ] Prevent comment creation when record status is not team_signature/rejected
- [ ] Prevent duplicate comments on same content version
- [ ] Update own comment text
- [ ] Delete own comment
- [ ] View comments from other collaborators
- [ ] Display employee names correctly
- [ ] Show timestamps in both Gregorian and Amharic formats
- [ ] Handle network errors gracefully
- [ ] Display appropriate error messages for each error case
- [ ] Permissions work correctly (edit/delete only own comments)
- [ ] Comments persist after page refresh


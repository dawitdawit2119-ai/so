# Position Types on Positions: Frontend Integration

## Overview

Positions can now have multiple position types through the new
`position_position_types` relationship.

The existing `positionType` property and `positionTypeId` database column are
still available for backward compatibility. Frontend code should use the new
`positionTypes` array for new UI and authorization logic.

The new array is included in the user/session payload returned by login and
`GET /api/auth/me`.

## User payload

The active position is available at:

```ts
user.employee.position
```

The new field is:

```ts
type Position = {
  id: string;
  key: string;
  name: {
    am: string;
    en: string;
  };
  permissions: Permission[];
  positionType?: PositionType | null; // legacy field
  positionTypes: PositionType[];      // new field
};

type PositionType = {
  id: string;
  key: string;
  name: {
    am: string;
    en: string;
  };
  isSystem?: boolean;
  unitId?: string | null;
  positionTypePermissions?: PositionTypePermission[];
};

type PositionTypePermission = {
  id: string;
  positionTypeId: string;
  permission: Permission;
};

type Permission = {
  id: string;
  key: string;
};
```

Example:

```json
{
  "employee": {
    "position": {
      "id": "position-id",
      "key": "ORG/UNIT/HEAD",
      "positionType": {
        "id": "legacy-position-type-id",
        "key": "office-head"
      },
      "positionTypes": [
        {
          "id": "office-head-type-id",
          "key": "office-head",
          "name": { "am": "...", "en": "Office Head" },
          "positionTypePermissions": [
            {
              "id": "relation-permission-id",
              "positionTypeId": "office-head-type-id",
              "permission": {
                "id": "permission-id",
                "key": "record:approve"
              }
            }
          ]
        }
      ]
    }
  }
}
```

`positionTypes` may be empty for a position with no relationship rows. Older
sessions may not contain the field until the user logs in again or the session
is recreated.

## Frontend permission checks

The backend accepts a permission when it is supplied by any of these sources:

- `user.permissions`
- `user.employee.position.permissions`
- `user.employee.position.positionTypes[*].positionTypePermissions[*].permission`

Use the same union on the frontend:

```ts
function getPermissionKeys(user: CurrentUser): Set<string> {
  const position = user.employee?.position;

  const keys = [
    ...(user.permissions ?? []).map((permission) => permission.key),
    ...(position?.permissions ?? []).map((permission) => permission.key),
    ...(position?.positionTypes ?? []).flatMap((positionType) =>
      (positionType.positionTypePermissions ?? []).map(
        (item) => item.permission?.key,
      ),
    ),
  ];

  return new Set(keys.filter(Boolean));
}

function hasAnyPermission(
  user: CurrentUser,
  requiredKeys: string[],
): boolean {
  const available = getPermissionKeys(user);
  return requiredKeys.some((key) => available.has(key));
}
```

Required permissions use **OR** semantics: the user needs at least one of the
requested permission keys.

For compatibility with older session data, use a fallback when necessary:

```ts
const positionTypes =
  position.positionTypes?.length > 0
    ? position.positionTypes
    : position.positionType
      ? [position.positionType]
      : [];
```

## Position-type relationship API

The IAM API base path is `/api`. Use the deployment’s configured version
prefix if applicable.

### Get position types assigned to a position

```http
GET /api/position-position-types/given-first/:positionId
Authorization: Bearer <access-token>
```

Response:

```json
{
  "count": 2,
  "items": [
    {
      "id": "relationship-id",
      "positionId": "position-id",
      "positionTypeId": "position-type-id"
    }
  ]
}
```

### Get positions assigned to a position type

```http
GET /api/position-position-types/given-second/:positionTypeId
Authorization: Bearer <access-token>
```

### Replace all position types for a position

```http
POST /api/position-position-types/assign-seconds-for-first
Authorization: Bearer <access-token>
Content-Type: application/json
```

```json
{
  "firstId": "position-id",
  "secondIds": [
    "position-type-id-1",
    "position-type-id-2"
  ]
}
```

This replaces the relationship rows for the specified position. Do not call
this endpoint with an empty array unless the intention is to remove all
position-type assignments.

### Replace all positions for a position type

```http
POST /api/position-position-types/assign-firsts-for-second
Authorization: Bearer <access-token>
Content-Type: application/json
```

```json
{
  "secondId": "position-type-id",
  "firstIds": [
    "position-id-1",
    "position-id-2"
  ]
}
```

### Delete one relationship

```http
DELETE /api/position-position-types/:relationshipId
Authorization: Bearer <access-token>
```

After relationship changes, the current user’s existing session will not be
updated automatically. Refresh/recreate the session or require the user to
log in again before expecting the new `positionTypes` array in the session
payload.

## Backward compatibility

- Do not remove reads of `positionType` yet.
- Prefer `positionTypes` for new screens and permission-aware UI.
- Treat `positionTypes` as an array even when it contains one item.
- Existing positions are backfilled from `positions.position_type_id`.
- The legacy position-type field remains supported while the backend migration
  is completed in a later phase.

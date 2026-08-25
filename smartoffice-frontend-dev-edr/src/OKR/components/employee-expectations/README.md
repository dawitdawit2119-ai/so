# Employee Expectations System

This is an independent weekly expectations system for employees, separate from the main expectations system.

## Features

- **Weekly Timeframe**: Set expectations for each week of the month (4 weeks per month)
- **Automatic Team Leader Detection**: Automatically gets `parentPositionId` from authenticated user
- **Detail Task Based**: Expectations are set per detail task
- **Yearly Overview**: Shows yearly totals and monthly totals
- **Bilingual Support**: Supports both English and Amharic

## API Endpoints Used

Based on the provided API endpoints:

```bash
# Get assigned detail tasks by team leader
GET /api/expectations/list/{planYearId}?positionId={positionId}

# Create weekly expectation
POST /api/expectations
{
  "detailTaskId": "uuid",
  "parentId": "uuid",      // Automatically detected from /api/auth/me
  "timeframe": "weekly",
  "year": 2025,
  "month": 1,
  "week": 1,
  "expectedValue": 1
}
```

## User Authentication Integration

The system automatically detects the team leader (parentPositionId) from the authenticated user's position data via `/api/auth/me`:

```json
{
  "positions": [
    {
      "parentPositionId": "881af717-a95d-4446-a318-7f7b395eb612"
      // ... other position data
    }
  ]
}
```

## Usage

1. Navigate to `/objective-management/{yearId}/employee-expectations`
2. Optional query parameter:
   - `positionId`: Employee's position ID (optional filter)
3. The system automatically detects the team leader from your position
4. Set weekly expectations for each detail task
5. Save changes

## URL Example

```
# Simple usage (parentId detected automatically)
/objective-management/2025/employee-expectations

# With position filter
/objective-management/2025/employee-expectations?positionId=881af717-a95d-4446-a318-7f7b395eb612
```

## Components

- `WeeklyEmployeeExpectationsTable`: Main table component for weekly expectations
- `EmployeeExpectationsPage`: Page wrapper with loading states and error handling
- `useEmployeeExpectations`: Hooks for API calls and mutations
- `employeeExpectationService`: API service functions

## Translation Keys

All translations are under the `employeeExpectations` namespace in both English and Amharic translation files.

## Data Structure

Each expectation record contains:

- `detailTaskId`: The task being tracked
- `parentId`: Team leader's position ID (auto-detected)
- `timeframe`: Always "weekly"
- `year`, `month`, `week`: Time period
- `expectedValue`: The expected value for that week

## Error Handling

The system handles several error cases:

- **No Team Leader**: Shows error if user has no `parentPositionId`
- **No Detail Tasks**: Shows message if no tasks found for the plan year
- **Loading States**: Shows skeleton loaders while fetching data
- **API Errors**: Shows toast notifications for save/update failures

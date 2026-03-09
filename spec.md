# Travel CRM

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full CRM application for a tours & travel company
- 3 fixed user accounts: Admin, Muskan, Nusrat (login with username/password)
- Lead management with full CRUD
- Lead assignment system (Admin assigns leads to Muskan or Nusrat)
- Lead categories: Package, Flight, Visa, Hotel
- Lead statuses: Cold, Interested, Travel Later, Itinerary Shared, Confirmed
- Lead fields: Name, Email, Phone, Travel Date, Destination, Budget, PAX (adults), Child (2-11yr), Infant (0-2yr), Category
- Notes section per lead (multiple notes with timestamp)
- Reminders per lead (date/time + message)
- Tasks per lead (to-do style, with completion toggle)
- Admin dashboard: view all leads, all agents, assign leads, filter by category/status/agent
- Agent dashboard (Muskan/Nusrat): view only own assigned leads, filter by category/status
- Lead detail page: full info + notes + reminders + tasks

### Modify
- Nothing (new project)

### Remove
- Nothing

## Implementation Plan
1. Backend: Lead, Note, Reminder, Task data models in Motoko
2. Backend: User roles (admin, agent) with fixed accounts
3. Backend: CRUD for leads, notes, reminders, tasks
4. Backend: Lead assignment API (admin only)
5. Frontend: Login page (username + password)
6. Frontend: Admin dashboard with all leads, filters, assign dropdown
7. Frontend: Agent dashboard with own leads only
8. Frontend: Lead detail page with notes, reminders, tasks sections
9. Frontend: Add/Edit lead form with all fields
10. Frontend: Category tabs (All / Package / Flight / Visa / Hotel)
11. Frontend: Status filter and agent filter

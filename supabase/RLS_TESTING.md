# RLS checks

- Anonymous users can read active governorates only.
- User A cannot read or update User B profile.
- A user cannot grant themselves admin.
- A user can create/update only their own company.
- Verification and audit data remain admin-controlled.
- Profile media paths must begin with the authenticated user UUID.

Create a development admin from the SQL editor:

```sql
insert into public.user_roles(user_id,role)
values('REPLACE_WITH_USER_UUID','admin')
on conflict(user_id,role) do nothing;
```

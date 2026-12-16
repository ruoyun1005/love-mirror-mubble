--RLS POLICTY
--
---
--user 的 rls policy
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access for users based on user_id"
ON "profile"
as permissive
FOR select
TO authenticated
USING (user_id = (select auth.uid()));
--
--update
CREATE POLICY "Enable update profile for users based on user_id"
ON "profile"
as permissive
FOR UPDATE
TO authenticated
USING ( user_id = (select auth.uid()) )
WITH CHECK ( user_id = (select auth.uid()) );
--
--
--matchrequest 的 rls policy
ALTER TABLE matchrequest ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access for users based on sender_id or receiver_id"
ON "matchrequest"
as permissive
FOR select
TO authenticated
USING ( sender_id = (select auth.uid()) or receiver_id = (select auth.uid()) );
--
--insert
CREATE POLICY "Enable insert for users based on sender_id"
ON "matchrequest"
as permissive
FOR insert
TO authenticated
WITH CHECK ( sender_id = (select auth.uid()) AND sender_id <> receiver_id);
--
--
--message 的 rls policy
ALTER TABLE message ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access for users based on Room_ID"
ON "message"
as permissive
FOR select
TO authenticated
USING ( is_room_member(room_id));
--
--insert
CREATE POLICY "Enable insert for users based on Room_ID and user_id"
ON "message"
as permissive
FOR insert
TO authenticated
WITH CHECK ( is_room_member(room_id) and user_id = (select auth.uid()));
--
--
--chatroom 的 rls policy
ALTER TABLE chatroom ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access for users based on Room_ID"
ON "chatroom"
as permissive
FOR select
TO authenticated
USING ( is_room_member(room_id));
--
--
--storage 的 rls policy
ALTER TABLE storage ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access profile for all users"
ON storage.objects
as permissive
FOR SELECT
TO public
USING (bucket_id IN ('avatars', 'items'));
--
--insert
CREATE POLICY "Enable insert for users based on user_id"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = (select auth.uid()::text)
);
--
--update
CREATE POLICY "Enable update for users based on user_id"
ON storage.objects
FOR update
TO authenticated
USING (bucket_id IN ('avatars') AND (storage.foldername(name))[1] = (select auth.uid()::text))
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = (select auth.uid()::text)
);
--
--delete
CREATE POLICY "Enable delete for users based on user_id"
ON storage.objects
FOR delete
TO authenticated
USING (bucket_id IN ('avatars') AND (storage.foldername(name))[1] = (select auth.uid()::text));
--
--
--quiz_fills 的 rls policy
ALTER TABLE quiz_fills ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access for users based on user_id"
ON "quiz_fills"
as permissive
FOR select
TO authenticated
USING ( user_id = (select auth.uid()) );
--
--
--equips 的 rls policy
ALTER TABLE equips ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access profile for users based on user_id"
ON "equips"
as permissive
FOR SELECT
TO authenticated
USING ( user_id = (select auth.uid()) );
--
--insert
CREATE POLICY "Enable insert for users based on user_id"
ON "equips"
as permissive
FOR INSERT
TO authenticated
WITH CHECK ( user_id = (select auth.uid()) );
--
--update
CREATE POLICY "Enable update profile for users based on user_id"
ON "equips"
as permissive
FOR UPDATE
TO authenticated
USING ( user_id = (select auth.uid()) )
WITH CHECK ( user_id = (select auth.uid()) );
--
--
--owns 的 rls policy
ALTER TABLE owns ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access profile for users based on user_id"
ON "owns"
as permissive
FOR SELECT
TO authenticated
USING ( user_id = (select auth.uid()) );
--
--
--earns 的 rls policy
ALTER TABLE earns ENABLE ROW LEVEL SECURITY;
--
--select
CREATE POLICY "Enable read access profile for users based on user_id"
ON "earns"
as permissive
FOR SELECT
TO authenticated
USING ( user_id = (select auth.uid()) );
--
--
--quiz 的 rls policy
ALTER TABLE quiz ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on quiz
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--question 的 rls policy
ALTER TABLE question ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on question
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--option 的 rls policy
ALTER TABLE option ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on option
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--per_tag 的 rls policy
ALTER TABLE per_tag ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on per_tag
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--calculate 的 rls policy
ALTER TABLE calculate ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on calculate
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--gets 的 rls policy
ALTER TABLE gets ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on gets
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--slot 的 rls policy
ALTER TABLE slot ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on slot
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--achievement 的 rls policy
ALTER TABLE achievement ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on achievement
as PERMISSIVE
for SELECT
to authenticated
using (true);
--
--
--item 的 rls policy
ALTER TABLE item ENABLE ROW LEVEL SECURITY;
--
--select
create policy "Enable read access for all users"
on item
as PERMISSIVE
for SELECT
to authenticated
using (true);



----GRANT
GRANT SELECT ON quiz TO authenticated;
GRANT SELECT ON question TO authenticated;
GRANT SELECT ON option TO authenticated;
GRANT SELECT ON per_tag TO authenticated;
GRANT SELECT ON calculate TO authenticated;
GRANT SELECT ON slot TO authenticated;
GRANT SELECT ON item TO authenticated;
GRANT SELECT ON achievement TO authenticated;
GRANT SELECT ON "user" TO authenticated;
GRANT UPDATE (username, gender, birthdate, photo, location, bio) ON "user" TO authenticated;
GRANT SELECT ON quiz_fills TO authenticated;
GRANT SELECT ON gets TO authenticated;
GRANT SELECT ON owns TO authenticated;
GRANT SELECT ON earns TO authenticated;
GRANT SELECT ON matchrequest TO authenticated;
GRANT SELECT ON chatroom TO authenticated;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT ON message TO authenticated;
GRANT SELECT ON equips TO authenticated;


GRANT EXECUTE ON FUNCTION submit_quiz TO authenticated;
GRANT EXECUTE ON FUNCTION get_best_match_users TO authenticated;
GRANT EXECUTE ON FUNCTION get_recommendations TO authenticated;
GRANT EXECUTE ON FUNCTION get_compatibility TO authenticated;


GRANT EXECUTE ON FUNCTION send_match_request TO authenticated;
GRANT EXECUTE ON FUNCTION respond_match_request TO authenticated;


GRANT EXECUTE ON FUNCTION buy_item TO authenticated;
GRANT EXECUTE ON FUNCTION equip_item TO authenticated;


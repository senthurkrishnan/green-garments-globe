# GGG Website Admin Guide

## Admin access setup (one time)

1. In the Supabase project, open **SQL Editor** and run the contents of `supabase/admin-access.sql` once. This creates the private administrator allow-list and the access-check function.
2. Open the GGG development website and choose **Login** (or open `/portal/`).
3. Select **Create Account** and register with the intended GGG administrator email: `sentur@greengarmentsglobe.co.in`. Use a strong private password. Never share it.
4. Confirm the email using the message sent by Supabase, then return to the sign-in page.
5. In SQL Editor, run the promotion statement shown at the bottom of `supabase/admin-access.sql` (the INSERT into `public.ggg_admins`). It grants admin access only to the confirmed account with that email.
6. Return to `/portal/` and sign in. The site checks the admin role and redirects an approved administrator to `/admin-workspace/`.

The catalogue photo storage setup is separate. It was created using `supabase/catalogue-photo-library.sql`; do not rerun it unless repairing the photo library setup.

## Upload product photographs

1. Sign in at `/portal/` using the approved administrator account.
2. In **Catalogue photo manager**, choose the correct **Category**: Men, Women, Kids, Infants & Babywear, Denim, Woven, Home Textiles, Activewear, Innerwear or Knitted Garments.
3. Click **Choose photographs** and select one or several JPG, PNG or WebP files. Each file must be 10 MB or smaller.
4. Optionally enter a style name and short description. If you select several files and enter one style name, the manager adds a number to each name. Leave the name blank to use each filename.
5. Click **UPLOAD TO CATALOGUE** and wait for the success message. Do not close the page while the upload is running.
6. The uploaded images appear in the photo manager and on the public Catalogue. Use **REFRESH PHOTOS** if needed.

For clean catalogue management, upload one product category at a time and use descriptive filenames/style references.

## Edit or remove a photograph

- Find the image in **Catalogue photo manager**.
- Change its style name, category or description, then click **SAVE CHANGES**.
- **DELETE** removes that uploaded image from the public catalogue and its storage object. Confirm the browser prompt only when you really intend to remove it.

Deleting a photo uploaded through the manager does not delete the original 147 photographs stored in the website's static GGG portfolio. Do not delete or replace the backup file `data/uploaded-catalogue-backup.json`.

## Manage buyer enquiries

- **Product enquiries** lists buyer submissions. Use **REFRESH** to reload.
- Change the status (New, Reviewing, Quoted, In progress, Completed or Closed), add private internal notes and click **SAVE**.
- Internal notes and status are for GGG administrators; they are not displayed to buyers.
- **Buyer accounts** lists registered buyer profiles.

## Important operating notes

- Sign out using **SIGN OUT** when finished, especially on a shared computer.
- Do not share administrator passwords or Supabase secret/service-role keys.
- Public product uploads are stored in the Supabase `catalogue-photos` bucket.
- The production branch and live domain are not changed by updates to the development preview. Launch to the live domain requires a separate approved production deployment.

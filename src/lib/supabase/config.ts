/** Clés publiques Supabase (sans danger côté navigateur : la sécurité repose sur les règles RLS). */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Faux tant que les deux variables ne sont pas renseignées (ex. dans Vercel). */
export const supabaseConfigure = Boolean(supabaseUrl && supabaseKey);

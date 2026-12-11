UPDATE site_settings SET value='manan@havocxagency.site', updated_at=now() WHERE key='contact.email' AND value IS DISTINCT FROM 'manan@havocxagency.site';
--> statement-breakpoint
UPDATE site_settings SET value='https://havocxagency.site', updated_at=now() WHERE key='social.website' AND value IN ('','https://havocx.agency');

-- Update only exact legacy seed values. Preserve any operator-edited content.
UPDATE "site_settings" SET "value" = 'Built to work. Engineered to last.', "updated_at" = now()
WHERE ("key" = 'brand.tagline' AND "value" = 'Strategy / Creative / Growth')
   OR ("key" = 'home.heroTitle' AND "value" = 'Make your brand impossible to miss.');
--> statement-breakpoint
UPDATE "site_settings" SET "value" = 'Independent software development and digital engineering. Websites, applications and custom systems built around your business.', "updated_at" = now()
WHERE ("key" = 'brand.description' AND "value" = 'Digital marketing, creative and web services for growing brands.')
   OR ("key" = 'home.heroDescription' AND "value" = 'Marketing, design and development services built around your audience and goals.');

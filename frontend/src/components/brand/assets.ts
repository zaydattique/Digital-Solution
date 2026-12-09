import type { Metadata } from "next";
const root="/assets/brand";
export const brandAssets = {
  logoDark: root + "/web/logo-horizontal-dark.png",
  logoLight: root + "/web/logo-horizontal-light.png",
  monogram: root + "/logo/HavocX_Monogram_Square.png",
  favicon: root + "/favicon/favicon.ico",
  faviconSmall: root + "/favicon/favicon-32.png",
  appleTouchIcon: root + "/favicon/apple-touch-icon.png",
  socialShare: root + "/web/social-share-1200x630.jpg",
} as const;
export const brandIcons: Metadata["icons"] = {
  icon: [{ url: brandAssets.favicon, type: "image/x-icon" }, ...[16,32,48,96,180,512].map(size=>({url: root + `/favicon/favicon-${size}.png`,sizes:`${size}x${size}`,type:"image/png"}))],
  shortcut: brandAssets.favicon,
  apple: [{url:brandAssets.appleTouchIcon,sizes:"180x180",type:"image/png"}],
};
export const brandPackFiles = [
  {
    "url": "/assets/brand/logo/HavocX_Monogram_Square.png",
    "label": "HX monogram"
  },
  {
    "url": "/assets/brand/logo/HavocX_Logo_Horizontal.png",
    "label": "Horizontal logo"
  },
  {
    "url": "/assets/brand/social-preview/HavocX_Social_Share_1200x630.png",
    "label": "Original social sharing artwork"
  },
  {
    "url": "/assets/brand/covers/LinkedIn_Company_Cover_1512x256.png",
    "label": "LinkedIn company cover"
  },
  {
    "url": "/assets/brand/covers/Instagram_Pinned_Post_1080x1350.png",
    "label": "Instagram pinned post"
  },
  {
    "url": "/assets/brand/covers/Facebook_Cover_1702x630.png",
    "label": "Facebook cover"
  },
  {
    "url": "/assets/brand/covers/X_Header_1500x500.png",
    "label": "X header"
  },
  {
    "url": "/assets/brand/covers/WhatsApp_Business_Cover_1211x681.png",
    "label": "WhatsApp Business cover"
  },
  {
    "url": "/assets/brand/profile/HavocX_Profile_1080x1080.png",
    "label": "Profile image 1080"
  },
  {
    "url": "/assets/brand/profile/HavocX_Profile_512x512.png",
    "label": "Profile image 512"
  },
  {
    "url": "/assets/brand/profile/HavocX_Profile_256x256.png",
    "label": "Profile image 256"
  },
  {
    "url": "/assets/brand/profile/HavocX_LinkedIn_Logo_400x400.png",
    "label": "LinkedIn company logo"
  },
  {
    "url": "/assets/brand/favicon/favicon-16.png",
    "label": "Favicon 16"
  },
  {
    "url": "/assets/brand/favicon/apple-touch-icon.png",
    "label": "Apple touch icon"
  },
  {
    "url": "/assets/brand/favicon/favicon-48.png",
    "label": "Favicon 48"
  },
  {
    "url": "/assets/brand/favicon/favicon-512.png",
    "label": "Favicon 512"
  },
  {
    "url": "/assets/brand/favicon/favicon-32.png",
    "label": "Favicon 32"
  },
  {
    "url": "/assets/brand/favicon/favicon.ico",
    "label": "Multi-size favicon"
  },
  {
    "url": "/assets/brand/favicon/favicon-96.png",
    "label": "Favicon 96"
  },
  {
    "url": "/assets/brand/favicon/favicon-180.png",
    "label": "Favicon 180"
  },
  {
    "url": "/assets/brand/web/logo-horizontal-light.png",
    "label": "Cropped logo for light surfaces"
  },
  {
    "url": "/assets/brand/web/logo-horizontal-dark.png",
    "label": "Logo for dark surfaces"
  },
  {
    "url": "/assets/brand/web/social-share-1200x630.jpg",
    "label": "Optimised 1200×630 sharing image"
  }
] as const;

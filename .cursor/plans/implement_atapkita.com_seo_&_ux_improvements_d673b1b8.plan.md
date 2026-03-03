---
name: Implement Atapkita.com SEO & UX Improvements
overview: "Implement improvements based on Atapkita.com analysis: Technical SEO (Schema markup), UX optimization (guest donation, sticky CTA), performance (image optimization), and content enhancement (campaign writing guide)."
todos: []
---

# Implement Atapkita.com SEO & UX Improvements

## Overview

Implementasi perbaikan berdasarkan analisis Atapkita.com untuk meningkatkan SEO, UX conversion, dan performance platform crowdfunding.

## Task Breakdown

### Backend Tasks

#### 1. Technical SEO - Schema Markup Implementation

**Branch:** `feat/campaign-schema-markup`
**Story Points:** 5

**Files to modify:**

- `src/modules/campaign/campaign.controller.ts` - Add schema generation
- `src/utils/schemaGenerator.ts` (NEW) - Schema markup utilities
- `src/middlewares/schema.middleware.ts` (NEW) - Inject schema to HTML

**Tasks:**

- Implement JSON-LD structured data for Campaign pages (Charity/Product schema)
- Add Organization schema for homepage
- Add BreadcrumbList schema for navigation
- Generate dynamic schema based on campaign data (title, description, targetAmount, currentAmount, etc.)
- Add schema validation endpoint for testing

#### 2. Guest Donation Support

**Branch:** `feat/donation-guest`
**Story Points:** 8

**Files to modify:**

- `src/modules/donation/donation.controller.ts` - Make donorId optional
- `src/modules/donation/donation.service.ts` - Handle guest donations
- `src/modules/donation/donation.repo.ts` - Update validation
- `prisma/schema/donation.prisma` - Make donorId nullable if needed

**Tasks:**

- Allow donation creation without authentication
- Add guest donor fields (name, email, phone) to donation model
- Create guest donation flow that doesn't require account creation
- Add email notification for guest donors
- Store guest donor info for potential account linking later

#### 3. Image Optimization - WebP Conversion

**Branch:** `feat/upload-image-optimization`
**Story Points:** 5

**Files to modify:**

- `src/middlewares/upload.middleware.ts` - Add image processing
- `src/utils/imageOptimizer.ts` (NEW) - Image compression & WebP conversion
- `src/config/cloudinary.ts` - Configure Cloudinary transformations

**Tasks:**

- Implement automatic image compression on upload
- Convert uploaded images to WebP format
- Generate multiple image sizes (thumbnail, medium, large)
- Add lazy loading support metadata
- Optimize existing images in database (migration script)

#### 4. Campaign Writing Guide API

**Branch:** `feat/campaign-writing-guide`
**Story Points:** 5

**Files to modify:**

- `src/modules/campaign/campaign.service.ts` - Add validation hints
- `src/modules/campaign/campaign.controller.ts` - Return writing tips
- `src/utils/campaignValidator.ts` (NEW) - Content quality checks

**Tasks:**

- Create API endpoint for campaign content quality scoring
- Return suggestions for improving campaign descriptions
- Add keyword density analysis
- Provide SEO tips based on category
- Validate minimum content length and quality

#### 5. Archive Completed Campaigns

**Branch:** `feat/campaign-archive`
**Story Points:** 3

**Files to modify:**

- `src/modules/campaign/campaign.repo.ts` - Add archive logic
- `src/modules/campaign/campaign.service.ts` - Handle archived campaigns
- `src/modules/campaign/campaign.controller.ts` - Archive endpoint

**Tasks:**

- Create archive status for completed/expired campaigns
- Prevent 404 errors for archived campaigns
- Add "Campaign Completed" overlay with similar campaigns suggestions
- Maintain SEO value with proper redirects/meta tags
- Add archive date and reason tracking

### Frontend Tasks

#### 6. Schema Markup Integration

**Branch:** `feat/campaign-schema-integration`
**Story Points:** 3

**Files to modify:**

- `src/features/campaigns/pages/CampaignDetailPage.tsx` - Add JSON-LD script
- `src/index.html` - Add organization schema
- `src/utils/schemaHelper.ts` (NEW) - Schema generation utilities

**Tasks:**

- Inject JSON-LD structured data in campaign detail pages
- Add Organization schema to homepage
- Implement BreadcrumbList for navigation
- Add FAQ schema if applicable
- Test with Google Rich Results Test

#### 7. Guest Donation Flow

**Branch:** `feat/donation-guest-flow`
**Story Points:** 8

**Files to modify:**

- `src/features/donations/pages/CheckoutPage.tsx` - Remove auth requirement
- `src/features/donations/components/GuestDonationForm.tsx` (NEW) - Guest form
- `src/app/router.tsx` - Make checkout public
- `src/components/ProtectedRoute.tsx` - Add optional auth

**Tasks:**

- Remove authentication requirement from donation flow
- Create guest donation form (name, email, phone)
- Add "Continue as Guest" option
- Show guest vs authenticated user benefits
- Implement guest donation success flow

#### 8. Sticky Donation CTA (Mobile)

**Branch:** `feat/campaign-sticky-cta`
**Story Points:** 3

**Files to modify:**

- `src/features/campaigns/pages/CampaignDetailPage.tsx` - Add sticky CTA
- `src/features/campaigns/components/StickyDonateButton.tsx` (NEW) - Sticky component
- `src/index.css` - Add mobile-specific styles

**Tasks:**

- Create sticky "Donasi" button for mobile devices
- Position at bottom of viewport
- Show progress and amount on sticky CTA
- Smooth scroll to donation form on click
- Hide on desktop, show only on mobile (< 768px)

#### 9. Image Optimization & Lazy Loading

**Branch:** `feat/campaign-image-optimization`
**Story Points:** 5

**Files to modify:**

- `src/features/campaigns/pages/CampaignDetailPage.tsx` - Add lazy loading
- `src/features/campaigns/components/CampaignCard.tsx` - Optimize images
- `src/components/ui/OptimizedImage.tsx` (NEW) - Reusable component
- `vite.config.ts` - Add image optimization plugin

**Tasks:**

- Implement lazy loading for campaign images
- Use WebP format with fallback to original
- Add blur placeholder for images
- Implement responsive image sizes (srcset)
- Add loading="lazy" attribute to all images

#### 10. Campaign Writing Guide UI

**Branch:** `feat/campaign-writing-guide-ui`
**Story Points:** 5

**Files to modify:**

- `src/features/campaigns/pages/CreateCampaignPage.tsx` - Add guide component
- `src/features/campaigns/components/WritingGuideTooltip.tsx` (NEW) - Guide tooltips
- `src/features/campaigns/components/ContentQualityIndicator.tsx` (NEW) - Quality score

**Tasks:**

- Add real-time content quality indicator
- Show writing tips and suggestions
- Display keyword suggestions based on category
- Add character/word count with recommendations
- Show SEO score and improvement tips

#### 11. Campaign Archive UI

**Branch:** `feat/campaign-archive-ui`
**Story Points:** 3

**Files to modify:**

- `src/features/campaigns/pages/CampaignDetailPage.tsx` - Handle archived state
- `src/features/campaigns/components/ArchiveOverlay.tsx` (NEW) - Archive overlay
- `src/features/campaigns/components/SimilarCampaigns.tsx` (NEW) - Similar campaigns

**Tasks:**

- Show "Campaign Completed" overlay for archived campaigns
- Display similar active campaigns
- Add proper meta tags for archived campaigns
- Maintain share functionality for completed campaigns
- Show completion date and final statistics

#### 12. Performance Optimization

**Branch:** `feat/app-performance-optimization`
**Story Points:** 8

**Files to modify:**

- `vite.config.ts` - Add build optimizations
- `src/main.tsx` - Add code splitting
- `src/app/router.tsx` - Implement lazy loading for routes

**Tasks:**

- Implement route-based code splitting
- Add service worker for caching
- Optimize bundle size
- Add preload hints for critical resources
- Implement virtual scrolling for campaign lists

## Story Points Summary

**Total Story Points:** 68 points

### Backend Tasks: 26 points

- Schema Markup: 5 points
- Guest Donation: 8 points
- Image Optimization: 5 points
- Writing Guide API: 5 points
- Archive Campaigns: 3 points

### Frontend Tasks: 42 points

- Schema Integration: 3 points
- Guest Donation Flow: 8 points
- Sticky CTA: 3 points
- Image Optimization: 5 points
- Writing Guide UI: 5 points
- Archive UI: 3 points
- Performance Optimization: 8 points

## Implementation Priority

### High Priority (Week 1-2) - 29 points

1. Guest Donation Flow (BE: 8 + FE: 8 = 16 points)
2. Sticky Donation CTA (FE: 3 points)
3. Image Optimization (BE: 5 + FE: 5 = 10 points)

### Medium Priority (Week 3-4) - 24 points

4. Schema Markup (BE: 5 + FE: 3 = 8 points)
5. Campaign Writing Guide (BE: 5 + FE: 5 = 10 points)
6. Archive Campaigns (BE: 3 + FE: 3 = 6 points)

### Low Priority (Week 5+) - 8 points

7. Performance Optimization (FE: 8 points)
8. Content Marketing/Blog (Future - TBD)

## Testing Requirements

- Test guest donation flow end-to-end
- Validate schema markup with Google Rich Results Test
- Test image optimization on various devices
- Verify sticky CTA on mobile devices
- Test campaign archive functionality
- Performance testing (Lighthouse, Core Web Vitals)

## Dependencies

- Backend: sharp (image processing), @types/jsonld (schema)
- Frontend: react-lazy-load-image-component, react-intersection-observer
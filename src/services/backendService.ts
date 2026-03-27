import { authService } from './authService'
import { usersService } from './usersService'
import { challengesService } from './challengesService'
import { categoriesService } from './categoriesService'
import { badgesService } from './badgesService'
import { feedService } from './feedService'
import { quotesService } from './quotesService'
import { appSettingsService } from './appSettingsService'
import { analyticsService } from './analyticsService'

// Backwards-compatible facade.
// Prefer importing domain services directly (authService, usersService, etc.).
export const backendService = {
  ...authService,
  ...usersService,
  ...challengesService,
  ...categoriesService,
  ...badgesService,
  ...feedService,
  ...quotesService,
  ...appSettingsService,
  ...analyticsService,
}

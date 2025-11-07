import express from 'express';
import { body, validationResult } from 'express-validator';
import OnboardingData from '../models/OnboardingData.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/onboarding
// @desc    Get user's onboarding data
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const onboarding = await OnboardingData.findOne({ userId: req.user._id });

    res.json({
      success: true,
      data: onboarding,
    });
  } catch (error) {
    console.error('Get onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   POST /api/onboarding
// @desc    Create/Update onboarding data
// @access  Private
router.post(
  '/',
  [
    protect,
    body('websiteUrl').isURL().withMessage('Valid website URL is required'),
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('industry').trim().notEmpty().withMessage('Industry is required'),
    body('usp').trim().notEmpty().withMessage('USP is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const {
        websiteUrl,
        companyName,
        punchline,
        industry,
        channels,
        usp,
        services,
        tone,
        preferredKeywords,
        language,
        brochureUrl,
        importantDates,
        faqResponses,
        currentStep,
      } = req.body;

      // Find existing onboarding data or create new
      let onboarding = await OnboardingData.findOne({ userId: req.user._id });

      if (onboarding) {
        // Update existing
        onboarding = await OnboardingData.findOneAndUpdate(
          { userId: req.user._id },
          {
            websiteUrl,
            companyName,
            punchline,
            industry,
            channels,
            usp,
            services,
            tone,
            preferredKeywords,
            language,
            brochureUrl,
            importantDates,
            faqResponses,
            currentStep: currentStep || onboarding.currentStep,
            completed: currentStep === 4 && faqResponses && faqResponses.length > 0,
          },
          { new: true, runValidators: true }
        );
      } else {
        // Create new
        onboarding = await OnboardingData.create({
          userId: req.user._id,
          websiteUrl,
          companyName,
          punchline,
          industry,
          channels,
          usp,
          services,
          tone,
          preferredKeywords,
          language,
          brochureUrl,
          importantDates,
          faqResponses,
          currentStep: currentStep || 1,
        });
      }

      // Update user's onboarded status if completed
      if (onboarding.completed) {
        await User.findByIdAndUpdate(req.user._id, { isOnboarded: true });
      }

      res.json({
        success: true,
        message: 'Onboarding data saved successfully',
        data: onboarding,
      });
    } catch (error) {
      console.error('Save onboarding error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error',
      });
    }
  }
);

// @route   POST /api/onboarding/generate-faq
// @desc    Generate FAQ questions based on onboarding data (placeholder for AI integration)
// @access  Private
router.post('/generate-faq', protect, async (req, res) => {
  try {
    const onboarding = await OnboardingData.findOne({ userId: req.user._id });

    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: 'Please complete the onboarding form first',
      });
    }

    // TODO: Replace with actual AI generation
    // For now, return placeholder questions
    const faqQuestions = [
      {
        question: `What makes ${onboarding.companyName} unique in the ${onboarding.industry} industry?`,
        answer: '',
      },
      {
        question: `How do ${onboarding.companyName}'s services benefit customers?`,
        answer: '',
      },
      {
        question: `What is the core value proposition of ${onboarding.companyName}?`,
        answer: '',
      },
      {
        question: `How does ${onboarding.companyName} stay ahead of competitors?`,
        answer: '',
      },
      {
        question: `What are the future plans and vision for ${onboarding.companyName}?`,
        answer: '',
      },
    ];

    res.json({
      success: true,
      questions: faqQuestions,
    });
  } catch (error) {
    console.error('Generate FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;

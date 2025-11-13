import express from 'express';
import { body, validationResult } from 'express-validator';
import OnboardingData from '../models/OnboardingData.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { generateFAQQuestions, validateFAQResponses } from '../services/faqGenerator.js';
import { upload, getFileUrl } from '../services/fileUpload.js';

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
// @desc    Generate FAQ questions based on company data
// @access  Private
router.post('/generate-faq', protect, async (req, res) => {
  try {
    const onboarding = await OnboardingData.findOne({ userId: req.user._id });
    
    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: 'Onboarding data not found. Please complete basic onboarding first.',
      });
    }

    // Generate FAQ questions
    const faqQuestions = await generateFAQQuestions(onboarding);
    
    // Update onboarding data with generated questions
    onboarding.faqResponses = faqQuestions;
    await onboarding.save();

    res.json({
      success: true,
      message: 'FAQ questions generated successfully',
      data: faqQuestions,
    });
  } catch (error) {
    console.error('Generate FAQ error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate FAQ questions',
    });
  }
});

// @route   PUT /api/onboarding/faq-responses
// @desc    Submit FAQ responses
// @access  Private
router.put('/faq-responses', protect, async (req, res) => {
  try {
    const { faqResponses } = req.body;
    
    // Validate FAQ responses
    const validation = validateFAQResponses(faqResponses);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid FAQ responses',
        errors: validation.errors,
      });
    }

    // Update onboarding data
    const onboarding = await OnboardingData.findOne({ userId: req.user._id });
    if (!onboarding) {
      return res.status(404).json({
        success: false,
        message: 'Onboarding data not found',
      });
    }

    onboarding.faqResponses = faqResponses;
    onboarding.completed = true; // Mark as completed when FAQ is submitted
    await onboarding.save();

    // Update user onboarding status
    await User.findByIdAndUpdate(req.user._id, { isOnboarded: true });

    res.json({
      success: true,
      message: 'FAQ responses saved successfully',
      data: onboarding,
    });
  } catch (error) {
    console.error('FAQ responses error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save FAQ responses',
    });
  }
});

// @route   POST /api/onboarding/upload-brochure
// @desc    Upload brochure file
// @access  Private
router.post('/upload-brochure', protect, upload.single('brochure'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const fileUrl = getFileUrl(req.user._id.toString(), req.file.filename);
    
    // Update onboarding data with brochure URL
    await OnboardingData.findOneAndUpdate(
      { userId: req.user._id },
      { brochureUrl: fileUrl },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: 'Brochure uploaded successfully',
      data: {
        filename: req.file.filename,
        url: fileUrl,
        size: req.file.size,
      },
    });
  } catch (error) {
    console.error('Upload brochure error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload brochure',
    });
  }
});

export default router;

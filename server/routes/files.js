import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { protect } from '../middleware/auth.js';
import { upload, getFileUrl, deleteFile, getFileInfo } from '../services/fileUpload.js';
import OnboardingData from '../models/OnboardingData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();

// @route   POST /api/files/upload
// @desc    Upload file (brochure, marketing material)
// @access  Private
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const fileUrl = getFileUrl(req.user._id, req.file.filename);
    const fileInfo = {
      name: req.file.originalname,
      filename: req.file.filename,
      url: fileUrl,
      type: req.file.mimetype,
      size: req.file.size
    };

    // Update onboarding data with file info
    const { fileType = 'brochure' } = req.body; // 'brochure' or 'salesMaterial'
    
    let onboardingData = await OnboardingData.findOne({ userId: req.user._id });
    if (!onboardingData) {
      onboardingData = new OnboardingData({ userId: req.user._id });
    }

    if (fileType === 'brochure') {
      onboardingData.brochureUrl = fileUrl;
    } else {
      if (!onboardingData.salesMaterials) {
        onboardingData.salesMaterials = [];
      }
      onboardingData.salesMaterials.push(fileInfo);
    }

    await onboardingData.save();

    res.json({
      success: true,
      message: 'File uploaded successfully',
      data: fileInfo
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'File upload failed'
    });
  }
});

// @route   GET /api/files/:userId/:filename
// @desc    Serve uploaded file
// @access  Private
router.get('/:userId/:filename', protect, (req, res) => {
  try {
    const { userId, filename } = req.params;
    
    // Check if user is accessing their own files or is admin
    if (req.user._id.toString() !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const uploadsDir = path.join(__dirname, '../uploads');
    const filePath = path.join(uploadsDir, userId, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error('File serve error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to serve file'
    });
  }
});

// @route   DELETE /api/files/:filename
// @desc    Delete uploaded file
// @access  Private
router.delete('/:filename', protect, async (req, res) => {
  try {
    const { filename } = req.params;
    const userId = req.user._id.toString();

    // Delete file from filesystem
    const deleted = deleteFile(userId, filename);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Remove from onboarding data
    const onboardingData = await OnboardingData.findOne({ userId: req.user._id });
    if (onboardingData) {
      // Check if it's the brochure
      if (onboardingData.brochureUrl && onboardingData.brochureUrl.includes(filename)) {
        onboardingData.brochureUrl = '';
      }
      
      // Check if it's in sales materials
      if (onboardingData.salesMaterials) {
        onboardingData.salesMaterials = onboardingData.salesMaterials.filter(
          material => material.filename !== filename
        );
      }
      
      await onboardingData.save();
    }

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('File delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file'
    });
  }
});

// @route   GET /api/files/list
// @desc    List user's uploaded files
// @access  Private
router.get('/list', protect, async (req, res) => {
  try {
    const onboardingData = await OnboardingData.findOne({ userId: req.user._id });
    
    const files = {
      brochure: null,
      salesMaterials: []
    };

    if (onboardingData) {
      if (onboardingData.brochureUrl) {
        const filename = path.basename(onboardingData.brochureUrl);
        files.brochure = getFileInfo(req.user._id.toString(), filename);
      }
      
      if (onboardingData.salesMaterials) {
        files.salesMaterials = onboardingData.salesMaterials.map(material => ({
          ...material,
          info: getFileInfo(req.user._id.toString(), material.filename)
        }));
      }
    }

    res.json({
      success: true,
      data: files
    });
  } catch (error) {
    console.error('File list error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list files'
    });
  }
});

export default router;

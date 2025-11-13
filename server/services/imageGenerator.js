import OpenAI from 'openai';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize OpenAI (only if API key is available)
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

/**
 * Generate cover image for blog post
 * @param {string} title - Blog post title
 * @param {Object} options - Image generation options
 * @returns {Promise<string>} - Generated image URL
 */
export async function generateCoverImage(title, options = {}) {
  try {
    const {
      style = 'professional',
      colors = ['#3B82F6', '#1E40AF'],
      includeText = true,
      size = '1792x1024', // 16:9 aspect ratio
      quality = 'standard'
    } = options;

    console.log(`🎨 Generating cover image for: "${title}"`);

    // Create image prompt based on title and style
    const imagePrompt = createImagePrompt(title, style, colors, includeText);

    // Try to generate image with OpenAI DALL-E
    if (openai) {
      try {
        const response = await openai.images.generate({
          model: "dall-e-3",
          prompt: imagePrompt,
          n: 1,
          size: size,
          quality: quality,
          style: style === 'artistic' ? 'vivid' : 'natural'
        });

        const imageUrl = response.data[0].url;
        
        // Download and save the image locally
        const savedImagePath = await downloadAndSaveImage(imageUrl, title);
        
        console.log(`✅ Cover image generated and saved: ${savedImagePath}`);
        return savedImagePath;

      } catch (openaiError) {
        console.warn('OpenAI image generation failed:', openaiError.message);
        // Fall back to placeholder generation
        return generatePlaceholderImage(title, options);
      }
    } else {
      console.warn('OpenAI API key not found, using placeholder image');
      return generatePlaceholderImage(title, options);
    }

  } catch (error) {
    console.error('Cover image generation error:', error);
    throw new Error(`Failed to generate cover image: ${error.message}`);
  }
}

/**
 * Create optimized image prompt for DALL-E
 */
function createImagePrompt(title, style, colors, includeText) {
  const styleDescriptions = {
    professional: 'clean, modern, corporate design with subtle gradients',
    creative: 'artistic, vibrant, creative design with dynamic elements',
    minimal: 'minimalist, simple, elegant design with lots of white space',
    tech: 'futuristic, digital, technology-focused design with geometric patterns',
    business: 'professional business design with charts, graphs, or office elements'
  };

  const colorDescription = colors.length > 0 ? `using colors ${colors.join(', ')}` : 'with professional blue tones';
  const textInstruction = includeText ? `Include the text "${title}" prominently displayed` : 'No text overlay needed';
  
  return `Create a ${styleDescriptions[style] || styleDescriptions.professional} blog header image ${colorDescription}. ${textInstruction}. The image should be suitable for a blog post about "${title}". High quality, professional, suitable for web use. 16:9 aspect ratio.`;
}

/**
 * Download image from URL and save locally
 */
async function downloadAndSaveImage(imageUrl, title) {
  try {
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '..', 'uploads', 'covers');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate filename from title
    const filename = `${generateSlug(title)}-${Date.now()}.png`;
    const filepath = path.join(uploadsDir, filename);

    // Download the image
    const response = await axios({
      method: 'GET',
      url: imageUrl,
      responseType: 'stream'
    });

    // Save to file
    const writer = fs.createWriteStream(filepath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', () => {
        const publicUrl = `/api/files/covers/${filename}`;
        resolve(publicUrl);
      });
      writer.on('error', reject);
    });

  } catch (error) {
    console.error('Image download error:', error);
    throw new Error(`Failed to download image: ${error.message}`);
  }
}

/**
 * Generate placeholder image when AI generation fails
 */
function generatePlaceholderImage(title, options = {}) {
  const {
    colors = ['#3B82F6', '#1E40AF'],
    style = 'professional'
  } = options;

  // For now, return a placeholder service URL
  // In production, you might want to use a service like Unsplash or generate SVG
  const encodedTitle = encodeURIComponent(title);
  const primaryColor = colors[0].replace('#', '');
  const secondaryColor = colors[1] || colors[0].replace('#', '');
  
  // Using a placeholder service (you can replace with your preferred service)
  return `https://via.placeholder.com/1792x1024/${primaryColor}/${secondaryColor}?text=${encodedTitle}`;
}

/**
 * Generate cover image variations for A/B testing
 */
export async function generateImageVariations(title, baseOptions = {}) {
  const variations = [
    { ...baseOptions, style: 'professional' },
    { ...baseOptions, style: 'creative' },
    { ...baseOptions, style: 'minimal' }
  ];

  const results = await Promise.allSettled(
    variations.map(options => generateCoverImage(title, options))
  );

  return results
    .filter(result => result.status === 'fulfilled')
    .map(result => result.value);
}

/**
 * Generate social media optimized images
 */
export async function generateSocialImages(title, content, options = {}) {
  const socialFormats = {
    facebook: { size: '1200x630', aspectRatio: '1.91:1' },
    twitter: { size: '1200x675', aspectRatio: '16:9' },
    linkedin: { size: '1200x627', aspectRatio: '1.91:1' },
    instagram: { size: '1080x1080', aspectRatio: '1:1' }
  };

  const results = {};

  for (const [platform, format] of Object.entries(socialFormats)) {
    try {
      const socialOptions = {
        ...options,
        size: format.size,
        includeText: true,
        style: 'social'
      };

      results[platform] = await generateCoverImage(
        `${title} - Social Post`, 
        socialOptions
      );
    } catch (error) {
      console.warn(`Failed to generate ${platform} image:`, error.message);
      results[platform] = generatePlaceholderImage(title, { 
        ...options, 
        size: format.size 
      });
    }
  }

  return results;
}

/**
 * Optimize image for web performance
 */
export async function optimizeImage(imagePath, options = {}) {
  // This would typically use a service like Sharp or ImageMagick
  // For now, return the original path
  // In production, implement image compression and optimization
  
  const {
    quality = 80,
    format = 'webp',
    width,
    height
  } = options;

  console.log(`📸 Image optimization requested for: ${imagePath}`);
  
  // Placeholder for image optimization logic
  // You can implement this using Sharp, ImageMagick, or cloud services
  
  return imagePath;
}

/**
 * Generate image alt text for accessibility
 */
export async function generateImageAltText(imageUrl, title, content) {
  try {
    if (!openai) {
      return `Cover image for blog post: ${title}`;
    }

    const prompt = `Generate descriptive alt text for a blog post cover image. 
    Blog title: "${title}"
    Content preview: "${content.substring(0, 200)}..."
    
    Create alt text that is:
    - Descriptive and specific
    - 125 characters or less
    - Accessible for screen readers
    - SEO-friendly
    
    Return only the alt text, no quotes or extra formatting.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an accessibility expert creating alt text for images."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 50
    });

    return response.choices[0].message.content.trim();

  } catch (error) {
    console.warn('Alt text generation failed:', error.message);
    return `Cover image for blog post: ${title}`;
  }
}

/**
 * Helper function to generate URL-friendly slug
 */
function generateSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

/**
 * Batch generate images for multiple blog posts
 */
export async function batchGenerateImages(blogPosts, options = {}) {
  const results = [];
  
  for (const post of blogPosts) {
    try {
      const imageUrl = await generateCoverImage(post.title, {
        ...options,
        style: post.style || options.style
      });
      
      results.push({
        blogId: post.id,
        title: post.title,
        imageUrl,
        success: true
      });
    } catch (error) {
      results.push({
        blogId: post.id,
        title: post.title,
        error: error.message,
        success: false
      });
    }
  }
  
  return results;
}

// All functions are already exported as named exports above

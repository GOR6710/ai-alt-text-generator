'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Loader2, Copy, Check, UploadCloud } from 'lucide-react';

export type AltTextStyle = 'descriptive' | 'concise' | 'seo';

export default function HomePage() {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [altText, setAltText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [style, setStyle] = useState<AltTextStyle>('descriptive');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string>('');
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('File too large. Maximum size is 10MB.');
        return;
      }
      
      setImage(file);
      setError('');
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);
  
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024
  });
  
  const handleGenerate = async () => {
    if (!image) return;
    
    setLoading(true);
    setAltText('');
    setError('');
    
    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('style', style);
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Generation failed');
      }
      
      const data = await response.json();
      setAltText(data.altText);
    } catch (err) {
      console.error('Generate error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate alt text');
    } finally {
      setLoading(false);
    }
  };
  
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(altText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy error:', err);
    }
  };
  
  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImage(null);
    setImagePreview('');
    setAltText('');
    setError('');
  };
  
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">
            AI Alt Text Generator
          </h1>
          <nav className="flex gap-4 items-center">
            <a href="#about" className="text-gray-600 hover:text-blue-600 transition-colors">
              About
            </a>
            <a href="#pricing" className="text-gray-600 hover:text-blue-600 transition-colors">
              Pricing
            </a>
            <a 
              href="/login" 
              className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Login
            </a>
          </nav>
        </div>
      </header>
      
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
          Generate Accessible Alt Text with AI
        </h2>
        <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
          Improve your website's accessibility and SEO with our AI-powered alt text generator. 
          Upload an image and get descriptive, concise, or SEO-optimized alt text in seconds.
        </p>
        
        {/* Main Tool Card */}
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl p-8 space-y-6">
          <h3 className="text-2xl font-bold text-left">Generate Alt Text</h3>
          
          {/* Style Selector */}
          <div className="space-y-3">
            <label className="text-base font-semibold block text-left">Alt Text Style</label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { value: 'descriptive', label: 'Descriptive', desc: 'Detailed description for accessibility' },
                { value: 'concise', label: 'Concise', desc: 'Short, 10-15 words max' },
                { value: 'seo', label: 'SEO-Optimized', desc: 'Includes keywords naturally' }
              ].map(option => (
                <div 
                  key={option.value}
                  className={`border rounded-lg p-4 cursor-pointer transition-all hover:bg-gray-50 ${
                    style === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                  onClick={() => setStyle(option.value as AltTextStyle)}
                >
                  <div className="font-medium">{option.label}</div>
                  <div className="text-sm text-gray-500 mt-1">{option.desc}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Image Uploader */}
          <div 
            {...getRootProps()} 
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors
              ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
          >
            <input {...getInputProps()} />
            {imagePreview ? (
              <div className="space-y-4">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="max-w-md mx-auto max-h-64 object-contain rounded-lg shadow-lg"
                />
                <p className="text-sm text-gray-500">
                  {image?.name} ({((image?.size || 0) / 1024 / 1024).toFixed(2)} MB)
                </p>
                <button 
                  type="button"
                  onClick={handleRemoveImage}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  Remove Image
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <UploadCloud className="mx-auto h-16 w-16 text-gray-400" />
                <div>
                  <p className="text-lg font-medium text-gray-700">
                    {isDragActive ? 'Drop the image here' : 'Drag & drop an image here'}
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    or click to select (max 10MB)
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-left">
              {error}
            </div>
          )}
          
          {/* Generate Button */}
          <button 
            onClick={handleGenerate}
            disabled={!image || loading}
            className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-all
              ${!image || loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl'
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Generating...
              </span>
            ) : (
              'Generate Alt Text'
            )}
          </button>
          
          {/* Result */}
          {altText && (
            <div className="space-y-3 pt-6 border-t">
              <div className="flex justify-between items-center">
                <label className="text-base font-semibold">Result</label>
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-left">
                <p className="text-gray-800 leading-relaxed">{altText}</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>Character count: {altText.length}</span>
                {style === 'seo' && altText.length > 125 && (
                  <span className="text-amber-600">
                    (Recommended: under 125 characters for SEO)
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
      
      {/* Features Section */}
      <section id="about" className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-center mb-12">Why Use Our AI Alt Text Generator?</h3>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '♿',
              title: 'Accessibility First',
              description: 'Generate alt text that helps visually impaired users understand your images. Comply with WCAG and ADA standards.'
            },
            {
              icon: '🚀',
              title: 'SEO Optimized',
              description: 'Improve your image search rankings with SEO-friendly alt text that includes relevant keywords naturally.'
            },
            {
              icon: '⚡',
              title: 'Save Time',
              description: 'Generate alt text for hundreds of images in minutes. Perfect for e-commerce sites, blogs, and large websites.'
            }
          ].map((feature, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h4 className="text-xl font-bold mb-3">{feature.title}</h4>
              <p className="text-gray-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t bg-gray-50">
        <div className="container mx-auto px-4 py-8 text-center text-gray-500">
          <p>&copy; 2026 AI Alt Text Generator. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}

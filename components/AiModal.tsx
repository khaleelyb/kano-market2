
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Product } from '../types';
import { CATEGORIES } from '../constants';
import { Icon } from './Icon';

interface AiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (productData: Omit<Product, 'id' | 'sellerId' | 'location' | 'date'>) => void;
  onUpdateProduct: (productData: Product) => void;
  productToEdit: Product | null;
}

export const AiModal: React.FC<AiModalProps> = ({ isOpen, onClose, onAddProduct, onUpdateProduct, productToEdit }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [details, setDetails] = useState('');
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const isEditMode = !!productToEdit;

  useEffect(() => {
    if (isOpen && productToEdit) {
      setTitle(productToEdit.title);
      setCategory(productToEdit.category);
      setPrice(String(productToEdit.price));
      setDescription(productToEdit.description);
      setImagePreview(productToEdit.image);
      // Details are not stored, so user must re-enter if they want to re-generate
      setDetails('');
    }
  }, [isOpen, productToEdit]);

  const handleGenerateDescription = async () => {
    if (!title || !price || !details) {
      alert('Please fill in Title, Price, and Key Details first.');
      return;
    }
    setIsGenerating(true);
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
    You are an expert copywriter for an online marketplace. 
    Generate a compelling, professional, and friendly product description for the following item.
    The description should be a single paragraph, around 3-5 sentences long.
    Highlight the key features and benefits to attract buyers. Be persuasive but honest.

    Product Details:
    - Title: ${title}
    - Category: ${category}
    - Price (in Nigerian Naira): ${Number(price)}
    - Key Details provided by seller: ${details}

    Generate the description now.
  `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      setDescription(response.text.trim());
    } catch (error) {
      console.error("Error generating description with Gemini:", error);
      setDescription("We had trouble generating an AI description. Please write one manually.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setImageFile(file);
    }
  };

  const handleClose = () => {
    setTitle('');
    setCategory(CATEGORIES[0]);
    setPrice('');
    setDetails('');
    setDescription('');
    setImageFile(null);
    setImagePreview(null);
    setIsGenerating(false);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !category || !description || !imagePreview) {
      alert('Please fill all fields and upload an image.');
      return;
    }
    
    if (isEditMode) {
        const updatedProduct: Product = {
            ...productToEdit,
            title,
            category,
            price: Number(price),
            description,
            image: imagePreview,
        };
        onUpdateProduct(updatedProduct);
    } else {
        const newProductData = {
            title,
            category,
            price: Number(price),
            description,
            image: imagePreview,
        };
        onAddProduct(newProductData);
    }
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 relative">
          <button onClick={handleClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">
            <Icon name="close" className="w-6 h-6" />
          </button>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">{isEditMode ? 'Edit Your Ad' : 'Post a New Ad'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product Title</label>
              <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-gray-200" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Product Image</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
                <div className="space-y-1 text-center">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Product preview" className="mx-auto h-32 w-auto rounded-md object-contain" />
                  ) : (
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-orange-600 hover:text-orange-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-orange-500">
                      <span>{isEditMode ? 'Change image' : 'Upload a file'}</span>
                      <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-500">{imageFile ? imageFile.name : 'PNG, JPG'}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <select id="category" value={category} onChange={e => setCategory(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-gray-200">
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (₦)</label>
                <input type="number" id="price" value={price} onChange={e => setPrice(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-gray-200" required />
              </div>
            </div>
            <div>
              <label htmlFor="details" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Key Details (for AI generation)</label>
              <textarea id="details" value={details} onChange={e => setDetails(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-gray-200" placeholder="e.g., Brand new, 256GB, Color: Space Black, Comes with charger"></textarea>
            </div>
            <div className="bg-orange-50 dark:bg-gray-700/50 p-4 rounded-lg border border-orange-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <label htmlFor="description" className="block text-sm font-medium text-orange-800 dark:text-orange-300">Product Description</label>
                <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} className="flex items-center space-x-2 bg-orange-600 text-white text-sm font-semibold px-3 py-1.5 rounded-full hover:bg-orange-700 transition-all duration-200 disabled:bg-orange-300 disabled:cursor-not-allowed">
                  <Icon name="sparkles" className="w-4 h-4" />
                  <span>{isGenerating ? 'Generating...' : 'Generate with AI'}</span>
                </button>
              </div>
              <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={5} className="mt-2 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-gray-200" placeholder="Click 'Generate with AI' or write your own description." required></textarea>
            </div>
            <div className="pt-4 flex justify-end">
              <button type="submit" className="bg-gray-800 dark:bg-gray-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-gray-900 dark:hover:bg-gray-500 transition-colors">
                {isEditMode ? 'Save Changes' : 'Post Ad'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

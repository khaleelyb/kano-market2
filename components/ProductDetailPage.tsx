
import React from 'react';
import { Product, User } from '../types';
import { Icon } from './Icon';

interface ProductDetailPageProps {
  product: Product;
  seller: User | null;
  onClose: () => void;
  onMessageSeller: (product: Product) => void;
  isSaved: boolean;
  onToggleSave: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ product, seller, onClose, onMessageSeller, isSaved, onToggleSave }) => {
  return (
    <div className="animate-fade-in">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <button onClick={onClose} className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-orange-600 font-semibold mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
            <span>Back to results</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Image Column */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
              <img src={product.image} alt={product.title} className="w-full h-96 object-cover" />
            </div>
          </div>

          {/* Details & Seller Column */}
          <div className="md:col-span-1">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md sticky top-24">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{product.title}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{product.category}</p>
              <p className="text-4xl font-bold text-orange-600 my-4">₦{product.price.toLocaleString()}</p>
              
              <div className="flex space-x-2 my-6">
                <button 
                  onClick={() => onMessageSeller(product)}
                  className="flex-1 bg-orange-600 text-white font-bold py-3 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Message Seller
                </button>
                <button
                  onClick={onToggleSave}
                  className={`p-3 rounded-lg transition-colors ${isSaved ? 'bg-orange-100 text-orange-600' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                  aria-label={isSaved ? 'Unsave product' : 'Save product'}
                >
                  <Icon name="heart" className="w-6 h-6" />
                </button>
              </div>

              {/* Seller Info */}
              {seller && (
                <div className="mt-6 pt-6 border-t dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Seller Information</h2>
                  <div className="flex items-center space-x-4">
                    <img src={seller.profilePicture} alt={seller.name} className="w-16 h-16 rounded-full object-cover" />
                    <div>
                      <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{seller.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Member since 2024</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="mt-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Description</h2>
            <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {product.description}
            </div>
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mt-6 pt-4 border-t dark:border-gray-700">
                <span>Location: {product.location}</span>
                <span>Posted: {product.date}</span>
            </div>
        </div>

      </div>
    </div>
  );
};

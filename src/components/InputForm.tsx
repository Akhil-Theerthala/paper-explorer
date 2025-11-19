import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Key, FileText, Cpu, X } from 'lucide-react';

interface InputFormProps {
    onSubmit: (apiKey: string, model: string, url: string, file: File | null) => void;
    isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
    const [apiKey, setApiKey] = useState('');
    const [model, setModel] = useState('gemini-flash-latest');
    const [url, setUrl] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (apiKey && (url || file)) {
            onSubmit(apiKey, model, url, file);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setUrl(''); // Clear URL if file is selected
        }
    };

    return (
        <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            onSubmit={handleSubmit}
            className="w-full max-w-2xl mx-auto p-6 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200 dark:border-neutral-800"
        >
            <div className="space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Paper Explorer
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Generate Bento-style summaries for arXiv papers using Gemini
                    </p>
                </div>

                <div className="space-y-4">
                    {/* API Key Input */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                            <Key size={18} />
                        </div>
                        <input
                            type="password"
                            placeholder="Enter Gemini API Key"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            required
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Model Selection */}
                        <div className="relative group md:col-span-1">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                <Cpu size={18} />
                            </div>
                            <select
                                value={model}
                                onChange={(e) => setModel(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none"
                            >
                                <option value="gemini-flash-latest">Gemini Flash Latest</option>
                                <option value="gemini-3-pro-preview">Gemini 3 Pro Preview</option>
                            </select>
                        </div>

                        {/* URL Input */}
                        <div className="relative group md:col-span-2">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                <FileText size={18} />
                            </div>
                            <input
                                type="text"
                                placeholder="Paste arXiv URL or..."
                                value={url}
                                onChange={(e) => {
                                    setUrl(e.target.value);
                                    setFile(null);
                                }}
                                disabled={!!file}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all disabled:opacity-50"
                            />
                        </div>
                    </div>

                    {/* File Upload */}
                    <div className="relative">
                        <div className="flex items-center justify-center w-full">
                            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 dark:hover:bg-neutral-800 dark:bg-neutral-900 hover:bg-gray-100 dark:border-neutral-700 dark:hover:border-neutral-600 transition-all">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {file ? (
                                            <span className="font-semibold text-blue-500">{file.name}</span>
                                        ) : (
                                            <>
                                                <span className="font-semibold">Click to upload PDF</span> or drag and drop
                                            </>
                                        )}
                                    </p>
                                </div>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept=".pdf"
                                    onChange={handleFileChange}
                                />
                            </label>
                            {file && (
                                <button
                                    type="button"
                                    onClick={() => setFile(null)}
                                    className="absolute top-2 right-2 p-1 bg-gray-200 dark:bg-neutral-700 rounded-full hover:bg-gray-300 dark:hover:bg-neutral-600 transition-colors"
                                >
                                    <X size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-xl shadow-lg shadow-blue-500/25 transform transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Analyzing Paper...</span>
                        </>
                    ) : (
                        <>
                            <Search size={20} />
                            <span>Generate Summary</span>
                        </>
                    )}
                </button>
            </div>
        </motion.form>
    );
};

import {API_BASE_URL} from "../services/apiConfig";
import {adminFetch as fetch} from '../utils/adminApi';
import React, { useState, useEffect } from 'react';
import Select from 'react-select';

function HomeEdit() {
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const apiBaseUrl = API_BASE_URL;
    // Database selection is configured only on the backend.

    // Fetch categories for dropdown
    useEffect(() => {
        fetch(`${apiBaseUrl}/catalog/categories`)
            .then((res) => res.json())
            .then((data) => setCategories(data))
            .catch((err) => console.error("Error fetching categories:", err));
    }, [apiBaseUrl]);

    // Fetch previously saved category (if any)
    const fetchSavedCategory = async () => {
        try {
            const res = await fetch(`${apiBaseUrl}/getSavedCategory`);
            const data = await res.json();

            if (data && data.CategoryId) {
                setSelectedCategory({
                    value: data.CategoryId,
                    label: categories.find((cat) => cat.Id === data.CategoryId)?.Name || "Saved Category"
                });
            }
        } catch (err) {
            console.error("Error fetching saved category:", err);
        }
    };

    useEffect(() => {
        if (categories.length > 0) {
            fetchSavedCategory();
        }
    }, [categories]);

    // Handle category change and save to DB
    const handleCategoryChange = async (selected) => {
        setSelectedCategory(selected);

        if (selected) {
            try {
                const response = await fetch(`${apiBaseUrl}/saveCategory`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ categoryId: selected.value }),
                });

                const result = await response.json();
                if (!result || result.error) {
                    console.error("Failed to save:", result.error);
                } else {
                    console.log("Saved:", result);
                    // 🔄 Refresh after save 
                    fetchSavedCategory();
                    window.location.reload();
                }
            } catch (err) {
                console.error("Error saving category:", err);
            }
        }
    };

    return (
        <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-2xl">
            <h1 className="text-2xl font-bold text-center text-emerald-600 mb-6">
                Select a Category
            </h1>

            <Select
                onChange={handleCategoryChange}
                value={selectedCategory}
                isClearable
                isSearchable
                className="react-select-container"
                classNamePrefix="react-select"
                options={categories.map((cat) => ({
                    value: cat.Id,
                    label: cat.Name,
                }))}
            />

            {selectedCategory && (
                <p className="mt-4 text-gray-700">
                    Selected Category: <strong>{selectedCategory.label}</strong> <br />
                    Saved Id: <strong>{selectedCategory.value}</strong>
                </p>
            )}
        </div>
    );
}

export default HomeEdit;

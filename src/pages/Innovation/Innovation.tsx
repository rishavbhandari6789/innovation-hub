import React, { useState } from "react";
import InnovationHero from "./components/InnovationHero";
import FilterBar from "./components/FilterBar";
import ActiveFilters from "./components/ActiveFilters";
import AdvancedFilters from "./components/AdvancedFilters";
import IdeasGrid from "./components/IdeasGrid";
import IdeasList from "./components/IdeasList";
import CategoriesSection from "./components/CategoriesSection";
import IdeaModal from "./components/IdeaModal";
import { useIdeasData } from "./hooks/useIdeasData";
import { api } from "../../api/client";
import { useFilters } from "./hooks/useFilters";
import "./Innovation.css";

const Innovation: React.FC = () => {
  const [viewMode, setViewMode] = useState<"gallery" | "list">("gallery");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technology",
    tags: "",
    priority: "Medium",
  });

  const { ideas, categories, refresh } = useIdeasData();

  const {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    selectedPriority,
    sortBy,
    setSortBy,
    showAdvancedFilters,
    setShowAdvancedFilters,
    dateRange,
    minVotes,
    clearAllFilters,
    getActiveFilterCount,
    removeFilter,
    getStatusClass,
    getPriorityColor,
    filteredAndSortedIdeas,
  } = useFilters(ideas);

  const handleModalOpen = () => setIsModalOpen(true);

  const handleModalClose = () => {
    setIsModalOpen(false);
    setFormData({
      title: "",
      description: "",
      category: "Technology",
      tags: "",
      priority: "Medium",
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ FIXED: backend-required fields included
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const tags = (formData.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      await api.createIdea({
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        priority: formData.priority,
        tags,

        // ✅ REQUIRED BY BACKEND
        author: "Anonymous",
        authorRole: "Employee",
        status: "review",
      });

      alert("Idea submitted successfully!");
      handleModalClose();
      await refresh();
    } catch (err) {
      console.error("Create idea failed:", err);
      alert("Failed to submit idea. Please check backend logs.");
    }
  };

  // ✅ FIX: this was missing and caused runtime crash
  const handleVote = async (id: string) => {
    try {
      await api.voteIdea(id);
      await refresh();
    } catch (e) {
      console.error(e);
      alert("Vote failed.");
    }
  };

  return (
    <div className="innovation-container">
      <InnovationHero onSubmitClick={handleModalOpen} />

      <div className="innovation-list-container">
        <section className="browse-section">
          <div className="section-header">
            <h2>Explore Innovation Ideas</h2>
            <span>{filteredAndSortedIdeas.length} ideas found</span>
          </div>

          <FilterBar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            viewMode={viewMode}
            setViewMode={setViewMode}
            sortBy={sortBy}
            setSortBy={setSortBy}
            showAdvancedFilters={showAdvancedFilters}
            setShowAdvancedFilters={setShowAdvancedFilters}
            activeFilterCount={getActiveFilterCount()}
          />

          <ActiveFilters
            searchTerm={searchTerm}
            selectedCategory={selectedCategory}
            selectedPriority={selectedPriority}
            dateRange={dateRange}
            minVotes={minVotes}
            onRemoveFilter={removeFilter}
            onClearAll={clearAllFilters}
          />

          {filteredAndSortedIdeas.length > 0 ? (
            viewMode === "gallery" ? (
              <IdeasGrid
                ideas={filteredAndSortedIdeas}
                getStatusClass={getStatusClass}
                getPriorityColor={getPriorityColor}
                onVote={handleVote}
              />
            ) : (
              <IdeasList
                ideas={filteredAndSortedIdeas}
                getStatusClass={getStatusClass}
                getPriorityColor={getPriorityColor}
                onVote={handleVote}
              />
            )
          ) : (
            <div className="empty-state">
              <h3>No ideas found</h3>
            </div>
          )}
        </section>

        <CategoriesSection
          categories={categories}
          onCategorySelect={setSelectedCategory}
        />
      </div>

      <IdeaModal
        isOpen={isModalOpen}
        formData={formData}
        onInputChange={handleInputChange}
        onSubmit={handleSubmit}
        onClose={handleModalClose}
      />
    </div>
  );
};

export default Innovation;
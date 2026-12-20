import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { listPets } from "../../api/pets";
import { searchPages } from "../../utils/search";
import { Icon } from "../Icon/Icon";

import "./SearchBar.css";

// Search box in the top bar. Suggests pages and the user's pets as you
// type; Enter or a click opens it. Anything with no match goes to the 404 page.
export function SearchBar() {
  const navigate = useNavigate();
  const listId = useId();
  const wrapper = useRef(null);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pets, setPets] = useState([]);

  const results = searchPages(query, pets);
  const showList = isOpen && query.trim() !== "";

  // Close the list when clicking anywhere else on the page
  useEffect(() => {
    function handleClickOutside(event) {
      if (!wrapper.current?.contains(event.target)) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function goTo(path, state) {
    setQuery("");
    setIsOpen(false);
    navigate(path, state ? { state } : undefined);
  }

  // Fetch the pets each time the box is clicked, so newly added pets show up.
  // If it fails, search still works for pages.
  function handleFocus() {
    setIsOpen(true);
    listPets()
      .then(setPets)
      .catch(() => {});
  }

  function handleChange(event) {
    setQuery(event.target.value);
    setActiveIndex(0);
    setIsOpen(true);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown" && results.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const typed = query.trim();
    if (!typed) return;

    const match = results[activeIndex] ?? results[0];
    if (match) {
      goTo(match.to);
    } else {
      // Typo or something that doesn't exist: show the 404 page
      goTo("/not-found", { searchedFor: typed });
    }
  }

  return (
    <form
      ref={wrapper}
      className="search-bar"
      role="search"
      onSubmit={handleSubmit}
    >
      <label className="search-bar__box">
        <Icon name="search" size={16} />
        <input
          type="text"
          placeholder="Search PawTrack"
          value={query}
          onChange={handleChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-label="Search PawTrack"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showList && results[activeIndex]
              ? `${listId}-${activeIndex}`
              : undefined
          }
        />
      </label>

      {showList && (
        <ul id={listId} className="search-bar__list" role="listbox">
          {results.length === 0 ? (
            <li className="search-bar__empty">
              Nothing matches "{query.trim()}". Press Enter to search anyway.
            </li>
          ) : (
            results.map((page, index) => (
              <li
                key={`${page.to}-${page.label}`}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                className={`search-bar__option${
                  index === activeIndex ? " search-bar__option--active" : ""
                }`}
                // mousedown, not click, so it fires before the input loses focus
                onMouseDown={(event) => {
                  event.preventDefault();
                  goTo(page.to);
                }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <Icon name={page.icon} size={16} />
                <span className="search-bar__label">
                  <Highlight text={page.label} query={query} />
                </span>
                {page.section && (
                  <span className="search-bar__section">{page.section}</span>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </form>
  );
}

// Makes the typed letters bold inside a suggestion
function Highlight({ text, query }) {
  const typed = query.trim().toLowerCase();
  const start = text.toLowerCase().indexOf(typed);
  if (!typed || start === -1) return text;
  return (
    <>
      {text.slice(0, start)}
      <mark>{text.slice(start, start + typed.length)}</mark>
      {text.slice(start + typed.length)}
    </>
  );
}

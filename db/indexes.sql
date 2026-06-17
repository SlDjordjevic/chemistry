-- GIN index for JSONB containment queries (@>) on composition
CREATE INDEX IF NOT EXISTS idx_compounds_composition_gin
    ON compounds USING GIN (composition);

-- B-tree index for formula lookups
CREATE INDEX IF NOT EXISTS idx_compounds_formula
    ON compounds (formula);

-- Index for confidence_level filtering
CREATE INDEX IF NOT EXISTS idx_compounds_confidence
    ON compounds (confidence_level);

-- Index on elements symbol
CREATE INDEX IF NOT EXISTS idx_elements_symbol
    ON elements (symbol);

-- Index on elements category for filtering
CREATE INDEX IF NOT EXISTS idx_elements_category
    ON elements (category);

-- Index on compound_images compound_id
CREATE INDEX IF NOT EXISTS idx_compound_images_compound_id
    ON compound_images (compound_id);

-- GIN index for tags array
CREATE INDEX IF NOT EXISTS idx_compounds_tags
    ON compounds USING GIN (tags);


-- Collaborator comments on letters (legacy record-collaborator-comments
-- feature, rebuilt): a discussion thread attached to a letter, used while a
-- letter moves through review. Authors may edit their own comments.
CREATE TABLE IF NOT EXISTS letters.letter_comments (
    id VARCHAR(64) PRIMARY KEY,
    tenant_id VARCHAR(64) NOT NULL,
    letter_id VARCHAR(64) NOT NULL,
    author_actor_id VARCHAR(64) NOT NULL,
    author_position_id VARCHAR(64) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at_ethiopian VARCHAR(64),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_letter_comments_letter
    ON letters.letter_comments (tenant_id, letter_id, created_at);

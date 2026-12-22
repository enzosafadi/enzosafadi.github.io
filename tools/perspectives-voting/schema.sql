PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS articles(slug TEXT PRIMARY KEY NOT NULL);
CREATE TABLE IF NOT EXISTS votes(
  article TEXT NOT NULL REFERENCES articles(slug),
  voter_hash TEXT NOT NULL CHECK(length(voter_hash)=64),
  choice TEXT NOT NULL CHECK(choice IN ('like','dislike')),
  PRIMARY KEY(article,voter_hash)
);
INSERT OR IGNORE INTO articles(slug) VALUES
 ('ai-is-not-a-strategy'),
 ('why-automating-a-broken-process-is-a-mistake');

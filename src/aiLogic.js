/**
 * Simple Rule-Based AI Logic for Priority Detection
 * Categorizes emergencies into 'high', 'medium', or 'low' priority.
 */

const HIGH_PRIORITY_KEYWORDS = ['unconscious', 'bleeding', 'heart', 'stroke', 'weapon', 'gun', 'fire', 'smoke', 'breathing', 'arrest', 'cpr', 'choking'];
const MEDIUM_PRIORITY_KEYWORDS = ['pain', 'fainted', 'suspicious', 'argument', 'theft', 'injury', 'broken', 'combative', 'missing', 'wandering'];

function determinePriority(type, description = "") {
  // Base priority from type
  if (type === 'fire') {
    return 'high'; // Fire is always high
  }

  const descLower = description.toLowerCase();

  // Check description for high priority keywords
  for (let kw of HIGH_PRIORITY_KEYWORDS) {
    if (descLower.includes(kw)) {
      return 'high';
    }
  }

  // Check description for medium priority keywords
  for (let kw of MEDIUM_PRIORITY_KEYWORDS) {
    if (descLower.includes(kw)) {
      return 'medium';
    }
  }

  // Default assignments if no keywords
  if (type === 'critical') {
    return 'high'; // Critical Medical is high by default
  }
  
  if (type === 'staff' || type === 'security') {
    return 'medium'; // Default staff assist, security
  }

  return 'low'; // Fallback
}

export { determinePriority };

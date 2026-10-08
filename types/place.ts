export type Place = {
  id: number;
  name: string;
  desc: string | null;
  image: string | null;
  lat: number;
  long: number;
  food: string | null;
  type: string | null;
};

export type ReviewScores = {
  rating: number | null;
  cleanliness: number | null;
};

export type PlaceWithReviews = Place & { reviews: ReviewScores[] | null };

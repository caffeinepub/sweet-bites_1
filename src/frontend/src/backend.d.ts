import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Post {
    id: string;
    title: string;
    content: string;
    createdAt: bigint;
    author: string;
    updatedAt: bigint;
    imageId: string;
}
export interface Review {
    id: string;
    customerName: string;
    createdAt: bigint;
    productId: string;
    comment: string;
    rating: bigint;
}
export interface Product {
    id: string;
    name: string;
    createdAt: bigint;
    description: string;
    category: Category;
    imageId: string;
    price: bigint;
}
export enum Category {
    cake = "cake",
    smallChops = "smallChops",
    snacks = "snacks",
    tigerNutJuice = "tigerNutJuice"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(post: Post): Promise<void>;
    createProduct(product: Product): Promise<void>;
    deletePost(postId: string): Promise<void>;
    deleteProduct(productId: string): Promise<void>;
    deleteReview(productId: string, reviewId: string): Promise<void>;
    getAllPosts(): Promise<Array<Post>>;
    getAllProducts(): Promise<Array<Product>>;
    getAllReviews(): Promise<Array<Review>>;
    getAverageRating(productId: string): Promise<number>;
    getCallerUserRole(): Promise<UserRole>;
    getPost(postId: string): Promise<Post>;
    getProduct(productId: string): Promise<Product>;
    getProductsByCategory(category: Category): Promise<Array<Product>>;
    getReviewsForProduct(productId: string): Promise<Array<Review>>;
    initializeSystem(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    submitReview(productId: string, review: Review): Promise<void>;
    updatePost(post: Post): Promise<void>;
    updateProduct(product: Product): Promise<void>;
}

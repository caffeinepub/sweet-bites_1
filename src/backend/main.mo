import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Mixin authorization and blob storage
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // PRODUCT CATALOG

  type Product = {
    id : Text;
    name : Text;
    category : Category;
    description : Text;
    price : Nat; // Price in Naira, no decimals
    imageId : Text; // Blob storage ID
    createdAt : Int;
  };

  type Category = {
    #cake;
    #tigerNutJuice;
    #smallChops;
    #snacks;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.id, product2.id);
    };
  };

  let products = Map.empty<Text, Product>();

  // REVIEWS

  type Review = {
    id : Text;
    productId : Text;
    customerName : Text;
    rating : Nat; // 1-5
    comment : Text;
    createdAt : Int;
  };

  module Review {
    public func compare(review1 : Review, review2 : Review) : Order.Order {
      Int.compare(review1.createdAt, review2.createdAt);
    };
  };

  let reviews = Map.empty<Text, List.List<Review>>();

  // BLOG POSTS/ANNOUNCEMENTS
  type Post = {
    id : Text;
    title : Text;
    content : Text;
    imageId : Text;
    author : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  module Post {
    public func compareByCreatedAtDesc(post1 : Post, post2 : Post) : Order.Order {
      Int.compare(post2.createdAt, post1.createdAt);
    };
  };

  let posts = Map.empty<Text, Post>();

  // PRODUCTS

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProductsByCategory(category : Category) : async [Product] {
    let filtered = products.values().filter(
      func(p) { p.category == category }
    );
    filtered.toArray().sort();
  };

  public query ({ caller }) func getProduct(productId : Text) : async Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  public shared ({ caller }) func createProduct(product : Product) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };

    switch (products.get(product.id)) {
      case (null) {
        products.add(product.id, product);
        ();
      };
      case (?_) { Runtime.trap("Product with this ID already exists") };
    };
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    if (not products.containsKey(productId)) {
      Runtime.trap("Product not found");
    };

    products.remove(productId);
  };

  // REVIEWS

  public shared ({ caller }) func submitReview(productId : Text, review : Review) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can submit reviews");
    };

    if (not products.containsKey(productId)) {
      Runtime.trap("Product not found");
    };

    let existingReviews = switch (reviews.get(productId)) {
      case (null) { List.empty<Review>() };
      case (?revList) { revList };
    };

    existingReviews.add(review);
    reviews.add(productId, existingReviews);
  };

  public query ({ caller }) func getReviewsForProduct(productId : Text) : async [Review] {
    switch (reviews.get(productId)) {
      case (null) { [] };
      case (?revList) { revList.toArray().sort() };
    };
  };

  public query ({ caller }) func getAverageRating(productId : Text) : async Float {
    switch (reviews.get(productId)) {
      case (null) { 0.0 };
      case (?revList) {
        if (revList.isEmpty()) {
          0.0;
        } else {
          let total = revList.toArray().foldRight(
            0,
            func(review, acc) { review.rating + acc },
          );
          total.toFloat() / revList.size().toNat().toFloat();
        };
      };
    };
  };

  public query ({ caller }) func getAllReviews() : async [Review] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all reviews");
    };

    let allReviewsList = List.empty<Review>();

    reviews.values().forEach(
      func(reviewList) {
        reviewList.forEach(
          func(review) {
            allReviewsList.add(review);
          }
        );
      }
    );

    allReviewsList.toArray().sort();
  };

  public shared ({ caller }) func deleteReview(productId : Text, reviewId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete reviews");
    };

    switch (reviews.get(productId)) {
      case (null) { Runtime.trap("No reviews found for this product") };
      case (?revList) {
        let filteredReviews = revList.filter(
          func(r) { r.id != reviewId }
        );

        if (filteredReviews.isEmpty()) {
          reviews.remove(productId);
        } else {
          reviews.add(productId, filteredReviews);
        };
      };
    };
  };

  // POSTS/ANNOUNCEMENTS

  public query ({ caller }) func getAllPosts() : async [Post] {
    let postArray = posts.values().toArray();
    postArray.sort(
      func(p1, p2) {
        Int.compare(p2.createdAt, p1.createdAt);
      }
    );
  };

  public query ({ caller }) func getPost(postId : Text) : async Post {
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post };
    };
  };

  public shared ({ caller }) func createPost(post : Post) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create posts");
    };

    switch (posts.get(post.id)) {
      case (null) {
        posts.add(post.id, post);
        ();
      };
      case (?_) { Runtime.trap("Post with this ID already exists") };
    };
  };

  public shared ({ caller }) func updatePost(post : Post) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update posts");
    };

    posts.add(post.id, post);
  };

  public shared ({ caller }) func deletePost(postId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete posts");
    };

    if (not posts.containsKey(postId)) {
      Runtime.trap("Post not found");
    };

    posts.remove(postId);
  };

  // ADMIN user pre-seeded in accessControlState

  // DATA SEEDING
  public shared ({ caller }) func initializeSystem() : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can initialize the system");
    };

    // Seed products
    let productsData = [
      // Cakes
      {
        id = "cake-1";
        name = "Red Velvet Cake";
        category = #cake;
        description = "Delicious red velvet with cream cheese frosting";
        price = 15000;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "cake-2";
        name = "Chocolate Fudge Cake";
        category = #cake;
        description = "Moist chocolate cake with rich fudge frosting";
        price = 18000;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "cake-3";
        name = "Vanilla Sponge Cake";
        category = #cake;
        description = "Light vanilla sponge with buttercream filling";
        price = 12000;
        imageId = "";
        createdAt = Time.now();
      },
      // Tiger Nut Juice
      {
        id = "juice-1";
        name = "Classic TigerNut Juice";
        category = #tigerNutJuice;
        description = "Fresh tiger nut juice made with natural ingredients";
        price = 800;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "juice-2";
        name = "Coconut TigerNut Juice";
        category = #tigerNutJuice;
        description = "Creamy tiger nut juice with coconut flavor";
        price = 1200;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "juice-3";
        name = "Ginger TigerNut Juice";
        category = #tigerNutJuice;
        description = "Spicy tiger nut juice with ginger infusion";
        price = 1000;
        imageId = "";
        createdAt = Time.now();
      },
      // Small Chops
      {
        id = "chops-1";
        name = "Puff Puff";
        category = #smallChops;
        description = "Fried dough balls, a Nigerian party favorite";
        price = 3000;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "chops-2";
        name = "Spring Rolls";
        category = #smallChops;
        description = "Crispy spring rolls with vegetable filling";
        price = 4000;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "chops-3";
        name = "Samosa";
        category = #smallChops;
        description = "Triangular pastries filled with spiced potatoes";
        price = 4000;
        imageId = "";
        createdAt = Time.now();
      },
      // Snacks
      {
        id = "snack-1";
        name = "Meat Pie";
        category = #snacks;
        description = "Pastry filled with minced meat and veggies";
        price = 1000;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "snack-2";
        name = "Beef Sausage Roll";
        category = #snacks;
        description = "Sausage wrapped in flaky pastry";
        price = 1200;
        imageId = "";
        createdAt = Time.now();
      },
      {
        id = "snack-3";
        name = "Chicken Pie";
        category = #snacks;
        description = "Pie filled with seasoned chicken and veggies";
        price = 1500;
        imageId = "";
        createdAt = Time.now();
      },
    ];

    for (product in productsData.values()) {
      products.add(product.id, product);
    };
  };
};

import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Order "mo:core/Order";
import AccessControl "authorization/access-control";

module {
  type Product = {
    id : Text;
    name : Text;
    category : {
      #cake;
      #tigerNutJuice;
      #smallChops;
      #snacks;
    };
    description : Text;
    price : Nat;
    imageId : Text;
    createdAt : Int;
  };

  type Review = {
    id : Text;
    productId : Text;
    customerName : Text;
    rating : Nat;
    comment : Text;
    createdAt : Int;
  };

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

  type ProductsMap = Map.Map<Text, Product>;
  type ReviewsMap = Map.Map<Text, List.List<Review>>;
  type PostsMap = Map.Map<Text, Post>;
  type AccessControlState = AccessControl.AccessControlState;

  type OldActor = {
    products : ProductsMap;
    reviews : ReviewsMap;
    accessControlState : AccessControlState;
  };

  type NewActor = {
    products : ProductsMap;
    reviews : ReviewsMap;
    accessControlState : AccessControlState;
    posts : PostsMap;
  };

  public func run(old : OldActor) : NewActor {
    let posts = Map.empty<Text, Post>();
    {
      old with
      posts
    };
  };
};

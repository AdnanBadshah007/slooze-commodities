import { gql } from '@apollo/client';

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      access_token
      user {
        id
        email
        role
      }
    }
  }
`;

export const PRODUCTS = gql`
  query Products {
    products {
      id
      name
      sku
      category
      unit
      quantity
      priceCents
      commodityType
      updatedAt
    }
  }
`;

export const DASHBOARD = gql`
  query Dashboard {
    dashboard {
      totalProducts
      totalQuantity
      totalValueCents
      byCategory {
        category
        productCount
        totalQuantity
      }
      lowStockAlerts {
        id
        name
        sku
        quantity
        unit
        category
      }
    }
  }
`;

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      id
      name
      sku
      category
      unit
      quantity
      priceCents
      commodityType
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($id: String!, $input: UpdateProductInput!) {
    updateProduct(id: $id, input: $input) {
      id
      name
      sku
      category
      unit
      quantity
      priceCents
      commodityType
    }
  }
`;

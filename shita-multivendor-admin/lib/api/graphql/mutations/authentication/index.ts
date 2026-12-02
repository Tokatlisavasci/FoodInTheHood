import { gql } from '@apollo/client';

export const OWNER_LOGIN = gql`
  mutation ownerLogin($email: String!, $password: String!) {
    ownerLogin(email: $email, password: $password) {
      token
      user {
        _id
        email
        name
        avatar
        role
      }
    }
  }
`;

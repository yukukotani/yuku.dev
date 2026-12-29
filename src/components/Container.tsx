import { FunctionalComponent, h } from 'preact';
import styles from './Container.module.css';

export const Container: FunctionalComponent = ({ children }) => {
  return <main class={styles.container}>{children}</main>;
};

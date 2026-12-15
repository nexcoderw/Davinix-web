import type { ComponentPropsWithoutRef } from "react";

export type CardProps = ComponentPropsWithoutRef<"article"> & {
  interactive?: boolean;
};

export function Card({
  className = "",
  interactive = false,
  ...props
}: CardProps) {
  return (
    <article
      {...props}
      className={`ui-card${interactive ? " ui-card--interactive" : ""} ${className}`.trim()}
    />
  );
}

export function CardHeader({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"header">) {
  return (
    <header {...props} className={`ui-card__header ${className}`.trim()} />
  );
}

export function CardBody({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={`ui-card__body ${className}`.trim()} />;
}

export function CardFooter({
  className = "",
  ...props
}: ComponentPropsWithoutRef<"footer">) {
  return (
    <footer {...props} className={`ui-card__footer ${className}`.trim()} />
  );
}

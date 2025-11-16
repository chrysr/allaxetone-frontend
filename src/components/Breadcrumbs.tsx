import React from "react";
import { Breadcrumb } from "react-bootstrap";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

type BreadcrumbItem = string | {
  label: string;
  path?: string;
};

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <div
      className="d-flex align-items-center px-3 py-2 rounded-3"
      style={{
        fontSize: "0.95rem",
        fontWeight: 500,
        color: "#ccc",
        height: "44px",
      }}
    >
      <Breadcrumb
        className="mb-0 flex-grow-1"
        listProps={{
          className: "mb-0 d-flex align-items-center",
        }}
        style={{ "--bs-breadcrumb-divider": "''" } as React.CSSProperties}

      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const label = typeof item === "string" ? item : item.label;
          const path = typeof item === "string" ? undefined : item.path;

          const linkStyle = {
            color: isLast ? "#fff" : "#6ea8fe",
            textDecoration: "none",
            transition: "color 0.2s ease",
          } as React.CSSProperties;

          return (
            <Breadcrumb.Item
              key={index}
              linkAs={!isLast && path ? Link : undefined}
              linkProps={!isLast && path ? { to: path, className: "text-decoration-none" } : undefined}
              active={isLast}
              className="d-flex align-items-center"
              style={{
                background: "transparent",
              }}
            >
              <span
                style={linkStyle}
                onMouseOver={(e) => {
                  if (!isLast) (e.target as HTMLElement).style.color = "#9ecbff";
                }}
                onMouseOut={(e) => {
                  if (!isLast) (e.target as HTMLElement).style.color = "#6ea8fe";
                }}
              >
                {label}
              </span>
              {!isLast && (
                <ChevronRight
                  size={16}
                  className="mx-2"
                  color="#555"
                  strokeWidth={2}
                />
              )}
            </Breadcrumb.Item>
          );
        })}
      </Breadcrumb>
    </div>
  );
};

export default Breadcrumbs;

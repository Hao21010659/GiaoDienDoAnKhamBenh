"use client";
import DynamicBreadcrumbs from "@/components/BreadCrumbs";
import Table from "@/components/doctors/table";
import React from "react";
import Link from "next/link";
import { Button } from "@heroui/button";

const Doctors = () => {
  return (
    <div className="flex flex-col gap-5 p-10">
      <DynamicBreadcrumbs />
      <Table />
      <div>
        <Link href="/">
          <Button radius="full" size="md" color="danger">
            Trở lại
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Doctors;

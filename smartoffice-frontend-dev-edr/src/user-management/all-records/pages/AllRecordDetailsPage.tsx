import LetterViewer from "@/record-management/components/common/letterViewer";

const AllRecordDetailsPage = () => {
  return (
    <div className="space-y-4">
      <LetterViewer
        backurl="/record-management/all-records"
        type="userRecord"
        shouldFetchInstance={false}
      />
    </div>
  );
};

export default AllRecordDetailsPage;
